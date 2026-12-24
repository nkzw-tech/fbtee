import { Card, Disclosure, Grid, Note, Tabs } from '@nkzw/design';
import { CodeBlock } from '@nkzw/design/code-block';
import { ArrowUpRightIcon } from '@phosphor-icons/react/ArrowUpRight';
import { BrowserIcon } from '@phosphor-icons/react/Browser';
import { DeviceMobileIcon } from '@phosphor-icons/react/DeviceMobile';
import { fbs } from 'fbtee';
import { useEffect, useState } from 'react';
import Command from './Command.tsx';

const fate = { name: 'fate', url: 'https://fate.technology' };

function Code({ code, language, name }: { code: string; language?: string; name?: string }) {
  return (
    <div className="snippet" data-wrap={language === 'text' || undefined} dir="ltr">
      <CodeBlock code={code} language={language} name={name} />
    </div>
  );
}

export default function Guide() {
  const sections = [
    {
      body: (
        <>
          <p>
            <fbt desc="Getting started description">
              Use a template for a new app, or install the runtime in an existing app.
            </fbt>
          </p>
          <Grid columns={2}>
            <Card href={fate.url} motion="lift">
              <BrowserIcon />
              <div>
                <strong>
                  <bdi>{fate.name}</bdi>
                </strong>
                <p>
                  <fbt desc="Web app template description">
                    <bdi>Vite</bdi> and <bdi>React</bdi> app setup
                  </fbt>
                </p>
              </div>
              <ArrowUpRightIcon />
            </Card>
            <Card href="https://github.com/nkzw-tech/expo-app-template" motion="lift">
              <DeviceMobileIcon />
              <div>
                <strong>
                  <fbt desc="Headline">
                    <bdi>Expo</bdi> app template
                  </fbt>
                </strong>
                <p>
                  <fbt desc="Expo app template description">
                    <bdi>React Native</bdi> and <bdi>Expo</bdi> app setup
                  </fbt>
                </p>
              </div>
              <ArrowUpRightIcon />
            </Card>
          </Grid>
          <h3>
            <fbt desc="Headline">Manual installation</fbt>
          </h3>
          <p>
            <fbt desc="Manual installation description">
              <strong>Requirements:</strong> <bdi dir="ltr">Node 22.12+</bdi>,{' '}
              <bdi dir="ltr">React 19+</bdi> (if using <bdi>React</bdi>)
            </fbt>
          </p>
          <Command text="npm install fbtee" />
          <p>
            <fbt desc="Compiler setup recommendation">
              Choose the native <bdi>Vite</bdi> or <bdi>Next.js</bdi> plugin, or use the low-level{' '}
              <bdi>Oxc</bdi> transform for a custom build integration.
            </fbt>
          </p>
          <Tabs
            items={[
              {
                content: (
                  <div>
                    <p>
                      <fbt desc="Vite setup instructions">
                        Use the native <bdi>Vite</bdi> plugin for the simplest setup. Add it before
                        the <bdi>React</bdi> plugin:
                      </fbt>
                    </p>
                    <Command text="npm install -D @nkzw/vite-plugin-fbtee @nkzw/fbtee-compiler" />
                    <Code
                      code={`import fbtee from '@nkzw/vite-plugin-fbtee';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    fbtee({
      fbtCommon: {
        Accept: 'Button label for accepting terms',
      },
      fbtEnumManifest: {},
    }),
    react(),
  ],
});`}
                      name="vite.config.ts"
                    />
                  </div>
                ),
                label: 'Vite',
                value: 'vite',
              },
              {
                content: (
                  <div>
                    <p>
                      <fbt desc="Next.js setup instructions">
                        Use the native <bdi>Oxc</bdi> plugin with either <bdi>Turbopack</bdi> or{' '}
                        <bdi>webpack</bdi>:
                      </fbt>
                    </p>
                    <Command text="npm install -D @nkzw/next-plugin-fbtee @nkzw/fbtee-compiler" />
                    <Code
                      code={`import withFbtee from '@nkzw/next-plugin-fbtee';

export default withFbtee({
  fbtCommon: {
    Accept: 'Button label for accepting terms',
  },
  fbtEnumManifest: {},
})({
  // Your Next.js configuration.
});`}
                      name="next.config.ts"
                    />
                  </div>
                ),
                label: 'Next.js',
                value: 'nextjs',
              },
            ]}
            label={fbs('Getting started', 'Headline')}
            narrow
            variant="underline"
          />
          <Disclosure
            title={
              <fbt desc="Headline">
                <bdi>fbtee</bdi> features
              </fbt>
            }
          >
            <dl>
              <dt>
                <fbt desc="Headline">Inline translations</fbt>
              </dt>
              <dd>
                <fbt desc="Inline translations description">
                  Write translatable text inline. No translation keys or <code dir="ltr">t()</code>{' '}
                  wrappers; the compiler extracts strings for translation providers.
                </fbt>
              </dd>
              <dt>
                <fbt desc="Headline">Proven in production</fbt>
              </dt>
              <dd>
                <fbt desc="Proven in production description">
                  Built on <bdi>Facebook</bdi>&apos;s <bdi>fbt</bdi>, with over a decade of
                  production usage serving billions of users, plus years in production at{' '}
                  <bdi>Athena Crisis</bdi>.
                </fbt>
              </dd>
              <dt>
                <fbt desc="Headline">Optimized performance</fbt>
              </dt>
              <dd>
                <fbt desc="Optimized performance description">
                  Compiles translations into an Intermediate Representation (<bdi>IR</bdi>) for
                  extraction, then optimizes the runtime output for performance.
                </fbt>
              </dd>
              <dt>
                <fbt desc="Headline">Easy setup</fbt>
              </dt>
              <dd>
                <fbt desc="Easy setup description">
                  Quick integration with <bdi>Vite</bdi>, <bdi>Next.js</bdi>, <bdi>Oxc</bdi>, and{' '}
                  <bdi>Expo</bdi>.
                </fbt>
              </dd>
            </dl>
          </Disclosure>
        </>
      ),
      id: 'getting-started',
      title: <fbt desc="Headline">Getting started</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="App setup description">
              <bdi>React</bdi> <bdi>TypeScript</bdi> projects should include the <bdi>JSX</bdi>{' '}
              declarations once in a global type file or app entry point:
            </fbt>
          </p>

          <Code code={`/// <reference types="fbtee/ReactTypes.d.ts" />`} />

          <p>
            <fbt desc="LocaleContext setup description">
              Most <bdi>React</bdi> apps should use <code dir="ltr">createLocaleContext</code>:
            </fbt>
          </p>

          <Code
            code={`import { createLocaleContext } from 'fbtee';
import { createRoot } from 'react-dom/client';

// Define available languages
const availableLanguages = new Map([
  ['en-US', 'English'],
  ['de-DE', 'Deutsch'],
  ['ja-JP', '日本語'],
]);

const loadLocale = async (locale: string) => {
  switch (locale) {
    case 'de-DE':
      return (await import('./translations/de-DE.json')).default['de-DE'];
    case 'ja-JP':
      return (await import('./translations/ja-JP.json')).default['ja-JP'];
    default:
      return {};
  }
};

const LocaleContext = createLocaleContext({
  availableLanguages,
  clientLocales: [navigator.language, ...navigator.languages],
  loadLocale,
});

await LocaleContext.preload();

createRoot(document.getElementById('root')!).render(
  <LocaleContext>
    <App />
  </LocaleContext>
);`}
          />

          <h4 id="scoped-runtimes">
            <fbt desc="Scoped runtime heading">Scoped runtimes</fbt>
          </h4>
          <p>
            <fbt desc="Scoped runtime description">
              Give part of a page its own language. Components use the nearest{' '}
              <code dir="ltr">LocaleProvider</code> through <code dir="ltr">useFbt()</code>, and
              async actions keep the locale they started with.
            </fbt>
          </p>
          <Code
            code={`import { createFbteeRuntime, LocaleProvider, useFbt } from 'fbtee';
import german from './translations/de-DE.json' with { type: 'json' };

const germanRuntime = createFbteeRuntime({ locale: 'de-DE', translations: german });

function SaveButton() {
  const { fbt } = useFbt();
  return <button>{fbt('Save', 'Save button')}</button>;
}

function Preview() {
  return (
    <LocaleProvider runtime={germanRuntime}>
      <SaveButton />
    </LocaleProvider>
  );
}`}
          />
          <p>
            <fbt desc="Scoped runtime global behavior">
              Global imports keep using the app&apos;s locale. Switch the provider&apos;s runtime to
              change languages, or call <code dir="ltr">mergeTranslations()</code> to add
              translations.
            </fbt>
          </p>

          <h4>
            <fbt desc="Headline">Server rendering</fbt>
          </h4>
          <p>
            <fbt desc="Server request isolation description">
              Use <code dir="ltr">runWithFbtee</code> from <code dir="ltr">fbtee/server</code> to
              give each server request its own locale, translations, and hooks, including
              asynchronous calls.
            </fbt>
          </p>
          <Code
            code={`import { runWithFbtee } from 'fbtee/server';
import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import german from './translations/de-DE.json' with { type: 'json' };

export function renderPage() {
  return runWithFbtee(
    { locale: 'de-DE', translations: german },
    () => renderToString(<App />),
  );
}`}
          />
          <p>
            <fbt desc="Server request scope rendering boundary">
              Load translations before rendering and initialize the browser with the same locale for
              hydration. Wrapping a component&apos;s <bdi>JSX</bdi> return does not scope its
              descendants.
            </fbt>
          </p>
        </>
      ),
      id: 'app-setup',
      title: <fbt desc="Headline">App setup</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Usage description">
              Every user-facing string should be wrapped in <code dir="ltr">&lt;fbt&gt;</code>,{' '}
              <code dir="ltr">fbt()</code>, or <code dir="ltr">fbs()</code>. Descriptions are
              required because they are the translator&apos;s context.
            </fbt>
          </p>

          <Grid columns={2}>
            <div>
              <h4>
                <fbt desc="Before example label">Before</fbt>
              </h4>
              <Code
                code={`const Greeting = () => (
  <div>Hello, World!</div>
);`}
              />
            </div>
            <div>
              <h4>
                <fbt desc="After example label">After</fbt>
              </h4>
              <Code
                code={`const Greeting = () => (
  <div>
    <fbt desc="Greeting">
      Hello, World!
    </fbt>
  </div>
);`}
              />
            </div>
          </Grid>

          <Note>
            <fbt desc="Usage note">
              <code dir="ltr">&lt;fbt&gt;</code> is auto-imported by the <bdi>fbtee</bdi> compiler
              integration. Use <code dir="ltr">fbt()</code> outside <bdi>JSX</bdi>.
            </fbt>
          </Note>
        </>
      ),
      id: 'writing-strings',
      title: <fbt desc="Headline">Writing strings</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Dynamic content description">
              Use <code dir="ltr">&lt;fbt:param&gt;</code> for dynamic values. Token names should
              describe the value, not its current English position.
            </fbt>
          </p>

          <Tabs
            items={[
              {
                content: (
                  <div>
                    <Code
                      code={`const UserGreeting = ({ name, score }) => (
  <div>
    <fbt desc="User greeting with score">
      Hello, <fbt:param name="userName">{name}</fbt:param>!
      You have <fbt:param name="userScore">{score}</fbt:param> points.
    </fbt>
  </div>
);`}
                    />
                  </div>
                ),
                label: <fbt desc="Tab label">Parameters</fbt>,
                value: 'param',
              },
              {
                content: (
                  <div>
                    <p>
                      <fbt desc="Components explanation">
                        <bdi>React</bdi> elements inside <code dir="ltr">&lt;fbt&gt;</code> are
                        automatically turned into implicit params:
                      </fbt>
                    </p>
                    <Code
                      code={`const WelcomeMessage = ({ user }) => (
  <div>
    <fbt desc="Welcome message with user component">
      Welcome back, <UserWithAvatar user={user} />!
      Check out your <Link href="/dashboard">dashboard</Link>.
    </fbt>
  </div>
);`}
                    />
                  </div>
                ),
                label: <fbt desc="Tab label">Components</fbt>,
                value: 'components',
              },
            ]}
            label={fbs('Dynamic content', 'Headline')}
            narrow
            variant="underline"
          />
          <Note>
            <fbt desc="Same param note">
              Use <code dir="ltr">fbt.sameParam()</code> or{' '}
              <code dir="ltr">&lt;fbt:same-param&gt;</code> when the same token appears more than
              once.
            </fbt>
          </Note>
        </>
      ),
      id: 'dynamic-content',
      title: <fbt desc="Headline">Dynamic content</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Lists description">
              <code dir="ltr">&lt;fbt:list&gt;</code> builds locale-aware lists:
            </fbt>
          </p>

          <Code
            code={`<fbt desc="People assigned to a task">
  Assigned to <fbt:list items={assignees} name="assigneeList" />.
</fbt>
`}
          />

          <p>
            <fbt desc="List function description">
              The standalone <code dir="ltr">list()</code> helper is available for {'non-'}
              <bdi>React</bdi> code:
            </fbt>
          </p>

          <Code
            code={`import { list } from 'fbtee';

const userList = list(['Alice', 'Bob', 'Charlie'], 'or', 'comma');
// "Alice, Bob, or Charlie"`}
          />
        </>
      ),
      id: 'lists',
      title: <fbt desc="Headline">Lists</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Pluralization description">
              Use <code dir="ltr">&lt;fbt:plural&gt;</code> when a count controls grammar.{' '}
              <bdi>fbtee</bdi> handles locale-specific plural rules.
            </fbt>
          </p>

          <Code
            code={`<fbt desc="Inbox unread count">
  You have{' '}
  <fbt:plural
    count={count}
    many="unread messages"
    name="unreadCount"
    showCount="yes"
  >
    an unread message
  </fbt:plural>
  .
</fbt>

// showCount can be "yes", "ifMany", or "no".`}
          />
        </>
      ),
      id: 'plurals',
      title: <fbt desc="Headline">Plurals</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Enums description">
              Use enums when runtime values map to a fixed set of translatable labels:
            </fbt>
          </p>

          <Code
            code={`const StatusLabels = {
  done: 'done',
  open: 'open',
};

<fbt desc="Task status label">
  This task is <fbt:enum enum-range={StatusLabels} value={status} />.
</fbt>;`}
          />
          <p>
            <fbt desc="Enum module note">
              For shared enum modules, use the <code dir="ltr">$FbtEnum</code> suffix so the
              collector can resolve them.
            </fbt>
          </p>
        </>
      ),
      id: 'enums',
      title: <fbt desc="Headline">Enums</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Pronouns description">
              Use <code dir="ltr">&lt;fbt:pronoun&gt;</code> when a phrase depends on a
              person&apos;s gender:
            </fbt>
          </p>

          <Code
            code={`<fbt desc="Photo sharing notification">
  <fbt:param name="name">{user.name}</fbt:param>{' '}
  shared{' '}
  <fbt:pronoun gender={user.gender} human type="possessive" /> photo.
</fbt>

// supported pronoun types are "subject", "object", "possessive", and "reflexive".`}
          />
        </>
      ),
      id: 'pronouns',
      title: <fbt desc="Headline">Pronouns and gender</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Common strings description">
              Common strings are reusable source strings with shared descriptions:
            </fbt>
          </p>

          <Code
            code={`<fbt common>Save</fbt>

// Pass common strings to the compiler:
{
  fbtCommon: {
    Save: 'Button label for saving changes',
  },
}`}
          />
        </>
      ),
      id: 'common-strings',
      title: <fbt desc="Headline">Common strings</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Plain text usage description">
              Use <code dir="ltr">fbs()</code> when you need a plain string, such as in{' '}
              <bdi>HTML</bdi> attributes:
            </fbt>
          </p>

          <Code
            code={`import { fbs } from 'fbtee';

<input
  type="text"
  placeholder={fbs('Enter your name', 'Placeholder for name input')}
/>

<button
  title={fbs('Click to save', 'Save button tooltip')}
  aria-label={fbs('Save document', 'Save button accessibility label')}
>
  Save
</button>`}
          />
        </>
      ),
      id: 'plain-strings',
      title: <fbt desc="Headline">Plain strings</fbt>,
    },
    {
      body: (
        <>
          <div>
            <div>
              <h4>
                <fbt desc="Step number and description">1. Extract strings</fbt>
              </h4>
              <Command text="pnpm fbtee collect" />
              <p>
                <fbt desc="Extract strings explanation">
                  This writes <code dir="ltr">source_strings.json</code>.
                </fbt>
              </p>
            </div>

            <div>
              <h4>
                <fbt desc="Step number and description">2. Prepare editable translation files</fbt>
              </h4>
              <p>
                <fbt desc="Translation files instructions">
                  Prepare editable locale files from the current source strings:
                </fbt>
              </p>
              <Command text="pnpm fbtee prepare-translations --source-strings source_strings.json --output-dir translations --locales de-DE fr-FR ja-JP" />
              <p>
                <fbt desc="Prepare translations explanation">
                  <code dir="ltr">prepare-translations</code> keeps existing translations, adds
                  missing entries, and marks new work with{' '}
                  <code dir="ltr">&quot;status&quot;: &quot;new&quot;</code>.
                </fbt>
              </p>
            </div>

            <div>
              <h4>
                <fbt desc="Step number and description">
                  3. Translating strings with coding agents
                </fbt>
              </h4>
              <p>
                <fbt desc="Coding agent translation explanation">
                  Coding agents work well on <bdi>fbtee</bdi> translation files because the app
                  context, existing translations, and product vocabulary are in the repository.
                </fbt>
              </p>
              <h5>
                <fbt desc="Coding agent prompt heading">Coding agent prompt</fbt>
              </h5>
              <Code
                code={`Run \`fbtee prepare-translations --source-strings source_strings.json --output-dir translations --locales de-DE fr-FR ja-JP pl-PL ru-RU zh-CN es-ES it-IT ko-KR pt-BR uk-UA\` for all the translations the app supports.

Look at all updated translation files. For every entry with \`"status": "new"\`, write a translation that matches the tone, voice, and language already used in the app and in the current locale.

Remove \`"status": "new"\` from each completed translation entry.`}
                language="text"
              />
            </div>

            <div>
              <h4>
                <fbt desc="Step number and description">4. Compile translations</fbt>
              </h4>
              <Command text="pnpm fbtee translate --source-strings source_strings.json --translations 'translations/*.json' --output-dir src/translations" />
              <p>
                <fbt desc="Compile translations explanation">
                  This generates optimized runtime files in <code dir="ltr">src/translations/</code>.
                </fbt>
              </p>
            </div>

            <div>
              <h4>
                <fbt desc="Step number and description">5. Ignore generated runtime output</fbt>
              </h4>
              <Code
                code={`.enum_manifest.json
source_strings.json
src/translations/`}
              />
            </div>
          </div>
        </>
      ),
      id: 'translation-workflow',
      title: <fbt desc="Headline">Translation workflow</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Locale management description">
              Use <code dir="ltr">useLocaleContext</code> to read or change the locale:
            </fbt>
          </p>

          <Code
            code={`import { useLocaleContext } from 'fbtee';
import { useTransition } from 'react';

const LanguageButton = () => {
  const [, startTransition] = useTransition();
  const { locale, setLocale } = useLocaleContext();

  return (
    <button onClick={() => startTransition(() => setLocale('de-DE'))}>
      {locale}
    </button>
  );
};`}
          />
        </>
      ),
      id: 'locale-management',
      title: <fbt desc="Headline">Locale management</fbt>,
    },
    {
      body: (
        <>
          <p>
            <fbt desc="ESLint plugin description">
              Install the optional <bdi>ESLint</bdi> plugin:
            </fbt>
          </p>

          <Command text="npm install -D @nkzw/eslint-plugin-fbtee" />

          <Tabs
            items={[
              {
                content: (
                  <div>
                    <Code
                      code={`import fbtee from '@nkzw/eslint-plugin-fbtee';

export default [fbtee.configs.recommended];`}
                    />
                  </div>
                ),
                label: <fbt desc="Tab label">Recommended</fbt>,
                value: 'recommended',
              },
              {
                content: (
                  <div>
                    <p>
                      <fbt desc="Strict configuration description">
                        Use the <code dir="ltr">strict</code> config if you want every user-facing
                        string to be wrapped.
                      </fbt>
                    </p>
                    <Code
                      code={`import fbtee from '@nkzw/eslint-plugin-fbtee';

export default [fbtee.configs.strict];`}
                    />
                  </div>
                ),
                label: <fbt desc="Tab label">Strict</fbt>,
                value: 'strict',
              },
              {
                content: (
                  <div>
                    <Code
                      code={`import fbtee from '@nkzw/eslint-plugin-fbtee';

export default [
  fbtee,
  {
    plugins: {
      '@nkzw/fbtee': fbtee,
    },
    rules: {
      '@nkzw/fbtee/no-empty-strings': [
        'error',
        {
          ignoredWords: ['Banana', 'pnpm install fbtee'],
        },
      ],
      '@nkzw/fbtee/no-unhelpful-desc': 'error',
      '@nkzw/fbtee/no-untranslated-strings': 'error',
    },
  },
];`}
                    />
                  </div>
                ),
                label: <fbt desc="Tab label">Custom</fbt>,
                value: 'custom',
              },
            ]}
            label={fbs('ESLint', 'Lint configuration')}
            narrow
            variant="underline"
          />
        </>
      ),
      id: 'eslint',
      title: (
        <fbt desc="Headline">
          <bdi>ESLint</bdi> plugin
        </fbt>
      ),
    },
    {
      body: (
        <>
          <p>
            <fbt desc="Better about fbtee description">
              <bdi>fbtee</bdi> keeps the core <bdi>fbt</bdi> programming model and modernizes the
              toolchain around it.
            </fbt>
          </p>
          <Disclosure title={<fbt desc="Feature title">Modern compiler packages</fbt>}>
            <p>
              <fbt desc="Easier setup description">
                Replace legacy <code dir="ltr">fbt</code> packages with <code dir="ltr">fbtee</code>{' '}
                and the matching <bdi>Vite</bdi>, <bdi>Next.js</bdi>, or low-level <bdi>Oxc</bdi>{' '}
                compiler package.
              </fbt>
            </p>
          </Disclosure>
          <Disclosure
            title={
              <fbt desc="Feature title">
                <bdi>TypeScript</bdi> and <bdi>ESM</bdi>
              </fbt>
            }
          >
            <p>
              <fbt desc="Statically typed description">
                Use <bdi>TypeScript</bdi> <bdi>JSX</bdi> declarations and modern <bdi>ESM</bdi>{' '}
                modules for app code, common strings, and enums.
              </fbt>
            </p>
          </Disclosure>
          <Disclosure
            title={
              <fbt desc="Feature title">
                Modern <bdi>React</bdi> support
              </fbt>
            }
          >
            <p>
              <fbt desc="React compatibility description">
                Works with <bdi dir="ltr">React 19</bdi>, fragments, Server Components, and current{' '}
                <bdi>JSX</bdi> patterns.
              </fbt>
            </p>
          </Disclosure>
          <Disclosure
            title={
              <fbt desc="Feature title">
                Current <bdi>CLI</bdi> workflow
              </fbt>
            }
          >
            <p>
              <fbt desc="Enhanced features description">
                Use <code dir="ltr">fbtee collect</code>,{' '}
                <code dir="ltr">fbtee prepare-translations</code>, and{' '}
                <code dir="ltr">fbtee translate</code> for the full translation workflow.
              </fbt>
            </p>
          </Disclosure>
          <Disclosure title={<fbt desc="Feature title">Runtime setup</fbt>}>
            <p>
              <fbt desc="Modernized codebase description">
                Replace legacy setup calls with <code dir="ltr">setupFbtee</code>,{' '}
                <code dir="ltr">setupLocaleContext</code>, or{' '}
                <code dir="ltr">createLocaleContext</code>.
              </fbt>
            </p>
          </Disclosure>
          <Disclosure title={<fbt desc="Feature title">Clearer errors</fbt>}>
            <p>
              <fbt desc="Updated tooling description">
                Archived <bdi>fbt</bdi> options were removed, and compiler errors point to modern
                replacements when one exists.
              </fbt>
            </p>
          </Disclosure>
        </>
      ),
      id: 'migration',
      title: (
        <fbt desc="Headline">
          Migration from <bdi>fbt</bdi>
        </fbt>
      ),
    },
  ];
  const [active, setActive] = useState('getting-started');
  useEffect(() => {
    const anchors = document.querySelectorAll<HTMLElement>('.chapter');
    function update() {
      let id = anchors[0].id;
      for (const anchor of anchors) {
        if (anchor.getBoundingClientRect().top > 125) {
          break;
        }
        id = anchor.id;
      }
      setActive(id);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <div className="guide" id="guide">
      <nav aria-labelledby="contents">
        <h2 id="contents">
          <fbt desc="Headline">Usage guide</fbt>
        </h2>
        {sections.map(({ id, title }) => (
          <a aria-current={active === id ? 'location' : undefined} href={'#' + id} key={id}>
            {title}
          </a>
        ))}
      </nav>
      <div>
        {sections.map(({ body, id, title }) => (
          <section className="chapter" id={id} key={id}>
            <h2>
              <a href={'#' + id}>{title}</a>
            </h2>
            {body}
          </section>
        ))}
      </div>
    </div>
  );
}
