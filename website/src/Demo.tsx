import { Card, Field, Select, TextField } from '@nkzw/design';
import { CodeBlock } from '@nkzw/design/code-block';
import { createFbteeRuntime, LocaleProvider, useFbt } from 'fbtee';
import { useActionState, useState } from 'react';
import AvailableLanguages, { getLocaleDirection } from './AvailableLanguages.tsx';
import { loadLocale } from './loadLocale.ts';
import french from './translations/fr-FR.json' with { type: 'json' };

function Greeting({ name }: { name: string }) {
  const { fbt, locale } = useFbt();
  return (
    <output
      data-long={name.length > 9 || undefined}
      dir={getLocaleDirection(locale)}
      lang={locale === 'fb-HX' ? 'en' : locale}
    >
      {fbt(['Hello, ', fbt.param('name', <bdi>{name}</bdi>), '!'], 'Greeting a visitor by name')}
    </output>
  );
}

const defaultName = 'Ada';

const initialRuntime = createFbteeRuntime({ locale: 'fr-FR', translations: french });

export function useExample() {
  const [runtime, changeLanguage] = useActionState(
    async (_previous: typeof initialRuntime, locale: string) => {
      const translations = await loadLocale(locale);
      return createFbteeRuntime({ locale, translations: { [locale]: translations } });
    },
    initialRuntime,
  );
  return { changeLanguage, runtime };
}

export default function Demo({ changeLanguage, runtime }: ReturnType<typeof useExample>) {
  const [name, setName] = useState(defaultName);
  return (
    <Card className="demo" id="example">
      <div dir="ltr">
        <CodeBlock
          code={`function Greeting({ name }) {
  return (
    <fbt desc="Greeting a visitor by name">
      Hello,{' '}
      <fbt:param name="name">{name}</fbt:param>!
    </fbt>
  );
}`}
          name="Greeting.tsx"
        />
      </div>
      <div className="preview">
        <LocaleProvider runtime={runtime}>
          <Greeting name={name.trim() || defaultName} />
        </LocaleProvider>
        <div className="inputs">
          <Field label={<fbt desc="Visitor name field">Name</fbt>}>
            {(props) => (
              <TextField
                {...props}
                dir="auto"
                maxLength={18}
                onChange={(event) => setName(event.target.value)}
                placeholder={defaultName}
                value={name}
              />
            )}
          </Field>
          <Field label={<fbt desc="Example language field">Language</fbt>}>
            {(props) => (
              <Select {...props} action={changeLanguage} value={runtime.locale}>
                {[...AvailableLanguages].map(([locale, label]) => (
                  <option key={locale} value={locale}>
                    {label.split(' (')[0]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      </div>
    </Card>
  );
}
