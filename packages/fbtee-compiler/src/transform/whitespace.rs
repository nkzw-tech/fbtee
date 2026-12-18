use super::*;
use oxc::semantic::SemanticBuilder;

pub(crate) fn migrate(filename: &str, source: &str) -> Result<Vec<(Span, String)>, String> {
    let allocator = Allocator::default();
    let source_type = oxc_napi::get_source_type(filename, None, Some("unambiguous"));
    let parsed = Parser::new(&allocator, source, source_type).parse();
    if let Some(error) = parsed.diagnostics.first() {
        return Err(error.to_string());
    }
    let program = parsed.program;
    let semantic = SemanticBuilder::new().build(&program);
    if let Some(error) = semantic.diagnostics.first() {
        return Err(error.to_string());
    }
    let scoping = semantic.semantic.into_scoping();
    let options = FbteeOptions::default();
    let mut bindings = BindingCollector::new(&options);
    bindings.visit_program(&program);
    bindings.collect_scoped(&program, &scoping);
    let mut migration = Migration {
        tx: FbteeTransform::new(
            &allocator,
            source,
            source_type,
            scoping,
            false,
            CallOptions::default(),
            bindings,
        ),
        edits: vec![],
    };
    migration.visit_program(&program);
    migration.edits.sort_by_key(|(span, _)| span.start);
    Ok(migration.edits)
}

struct Migration<'a, 'o> {
    tx: FbteeTransform<'a, 'o>,
    edits: Vec<(Span, String)>,
}

impl<'a> Visit<'a> for Migration<'a, '_> {
    fn enter_scope(&mut self, flags: ScopeFlags, id: &std::cell::Cell<Option<ScopeId>>) {
        self.tx.enter_scope(flags, id);
    }

    fn leave_scope(&mut self) {
        self.tx.leave_scope();
    }

    fn visit_jsx_element(&mut self, element: &JSXElement<'a>) {
        let opening = &element.opening_element;
        if let Some((module, None)) = jsx_element_kind(&opening.name) {
            if self.tx.jsx_binding_is_fbtee(module) {
                let preserve = JsxAttrs::new(&opening.attributes)
                    .boolean("preserveWhitespace")
                    .unwrap_or(false);
                self.children(&element.children, preserve, false);
            }
        }
        // Nested translations can also occur inside attributes and parameter values.
        walk::walk_jsx_element(self, element);
    }

    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        if let Some((_, ident)) = call_module_name(call) {
            if call_member_method(call).is_none() && self.tx.ident_is_fbtee(ident) {
                if let Some(text) = call.arguments.first().and_then(argument_expr) {
                    let preserve = call
                        .arguments
                        .get(2)
                        .and_then(argument_expr)
                        .and_then(|expr| parse_object(expr).boolean("preserveWhitespace"))
                        .unwrap_or(false);
                    self.expression(text, preserve);
                }
            }
        }
        walk::walk_call_expression(self, call);
    }
}

impl Migration<'_, '_> {
    fn expression(&mut self, expr: &Expression<'_>, preserve: bool) {
        match unwrap_transparent_expression(expr) {
            Expression::JSXElement(element)
                if jsx_element_kind(&element.opening_element.name).is_none() =>
            {
                self.children(&element.children, preserve, true)
            }
            Expression::JSXFragment(fragment) => self.children(&fragment.children, preserve, true),
            Expression::ArrayExpression(array) => {
                for expr in array
                    .elements
                    .iter()
                    .filter_map(|item| item.as_expression())
                {
                    self.expression(expr, preserve);
                }
            }
            Expression::BinaryExpression(binary) if binary.operator == BinaryOperator::Addition => {
                self.expression(&binary.left, preserve);
                self.expression(&binary.right, preserve);
            }
            Expression::TemplateLiteral(template) => {
                for expr in &template.expressions {
                    self.expression(expr, preserve);
                }
            }
            _ => {}
        }
    }

    fn children(&mut self, children: &[JSXChild<'_>], preserve: bool, implicit: bool) {
        for (index, child) in children.iter().enumerate() {
            let before = &children[..index];
            let after = &children[index + 1..];
            match child {
                JSXChild::Text(text) => {
                    let raw = text.value.as_str();
                    let decoded = decode_jsx_entities(raw);
                    let cleaned = clean_jsx_text(raw);
                    if decoded.chars().all(|c| c != '\u{a0}' && c.is_whitespace()) {
                        // v6 discarded standalone spaces, even with preserveWhitespace.
                        if !cleaned.is_empty() && !before.is_empty() && !after.is_empty() {
                            self.edits.push((text.span, String::new()));
                        }
                    } else if preserve {
                        // v6 cleaned top-level JSX but kept raw text inside implicit parameters.
                        if implicit && decoded != cleaned {
                            self.literal(text.span, &decoded);
                        }
                    } else {
                        let old = normalize_spaces(&decoded, false);
                        let new = normalize_spaces(&cleaned, false);
                        if old.starts_with(' ')
                            && !new.starts_with(' ')
                            && needs_space(before.iter().rev(), false)
                        {
                            self.space(text.span.start);
                        }
                        if old.ends_with(' ')
                            && !new.ends_with(' ')
                            && needs_space(after.iter(), true)
                        {
                            self.space(text.span.start + raw.trim_end().len() as u32);
                        }
                    }
                }
                JSXChild::Element(element) => match jsx_element_kind(&element.opening_element.name)
                {
                    None => self.children(&element.children, preserve, true),
                    Some((_, Some(kind))) if matches!(kind.as_str(), "plural" | "name") => {
                        self.construct(element, &kind, preserve, before);
                    }
                    _ => {}
                },
                JSXChild::Fragment(fragment) => self.children(&fragment.children, preserve, true),
                JSXChild::ExpressionContainer(container) => {
                    if let Some(expr) = container.expression.as_expression() {
                        self.expression(expr, preserve);
                    }
                }
                JSXChild::Spread(_) => {}
            }
        }
    }

    fn construct(
        &mut self,
        element: &JSXElement<'_>,
        kind: &str,
        preserve: bool,
        before: &[JSXChild<'_>],
    ) {
        for child in &element.children {
            let JSXChild::Text(text) = child else {
                continue;
            };
            let raw = text.value.as_str();
            if raw.trim().is_empty() {
                continue;
            }
            let old = if kind == "plural" {
                let old = normalize_spaces(&decode_jsx_entities(raw), preserve);
                // A leading space on the singular only matters when it separates
                // two adjacent values. Don't rewrite every indented plural.
                if !preserve
                    && (!needs_space(before.iter().rev(), false)
                        || JsxAttrs::new(&element.opening_element.attributes)
                            .string("showCount")
                            .as_deref()
                            == Some("yes"))
                {
                    continue;
                }
                old.trim_end().to_string()
            } else {
                normalize_spaces(raw, false)
            };
            if old != normalize_spaces(&clean_jsx_text(raw), preserve) {
                self.literal(text.span, &old);
            }
        }
    }

    fn literal(&mut self, span: Span, value: &str) {
        self.edits.push((span, format!("{{{}}}", quote(value))));
    }

    fn space(&mut self, pos: u32) {
        self.edits.push((Span::new(pos, pos), "{' '}".into()));
    }
}

// Ignore JSX comments and indentation. A neighboring literal may already
// provide the separator, including one added by a previous migration.
fn needs_space<'a, 'b: 'a>(
    siblings: impl Iterator<Item = &'a JSXChild<'b>>,
    leading: bool,
) -> bool {
    for sibling in siblings {
        let text = match sibling {
            JSXChild::Text(text) => {
                let value = decode_jsx_entities(text.value.as_str());
                if value.chars().all(|c| c != '\u{a0}' && c.is_whitespace()) {
                    continue;
                }
                // Across a comment, let the earlier text supply the separator
                // if both edges would lose their whitespace.
                if leading {
                    clean_jsx_text(text.value.as_str())
                } else {
                    value
                }
            }
            JSXChild::ExpressionContainer(container) => {
                let Some(expr) = container.expression.as_expression() else {
                    continue;
                };
                let Some(value) = expression_string(expr) else {
                    return true;
                };
                value
            }
            _ => return true,
        };
        let text = normalize_spaces(&text, false);
        return if leading {
            !text.starts_with(' ')
        } else {
            !text.ends_with(' ')
        };
    }
    false
}
