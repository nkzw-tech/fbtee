import '@nkzw/design/nakazawa.css';
import { Button, DropdownMenu, Holo } from '@nkzw/design';
import { Footer, Header } from '@nkzw/design/site';
import { ArrowRightIcon } from '@phosphor-icons/react/ArrowRight';
import { CaretDownIcon } from '@phosphor-icons/react/CaretDown';
import { TranslateIcon } from '@phosphor-icons/react/Translate';
import { fbs, useLocaleContext } from 'fbtee';
import { useLayoutEffect } from 'react';
import AvailableLanguages, {
  getLocaleDirection,
  type AvailableLocale,
} from './AvailableLanguages.tsx';
import Command from './Command.tsx';
import Demo, { useExample } from './Demo.tsx';
import Guide from './Guide.tsx';
import Ribbon from './Ribbon.tsx';

const github = 'https://github.com/nkzw-tech/fbtee';
const maintainer = 'Nakazawa Tech';
const languages = [...AvailableLanguages].map(([value, label]) => ({ label, value }));

function Navigation() {
  return (
    <>
      <a href="#example">
        <fbt desc="Example link">Example</fbt>
      </a>
      <a href="#getting-started">
        <fbt desc="Headline">Getting started</fbt>
      </a>
      <a href="#app-setup">
        <fbt desc="Headline">Usage guide</fbt>
      </a>
    </>
  );
}

function SiteLanguage() {
  const { locale, setLocale } = useLocaleContext();
  const label = fbs('Change language', 'Locale switcher button');
  return (
    <DropdownMenu
      action={(next) => {
        setLocale(next);
        localStorage.setItem('fbtee:locale', next);
      }}
      align="end"
      items={languages}
      label={label}
      trigger={
        <Button aria-label={label} className="language" icon={<TranslateIcon />} variant="quiet">
          <bdi>{AvailableLanguages.get(locale as AvailableLocale)?.split(' (')[0]}</bdi>
          <CaretDownIcon weight="bold" />
        </Button>
      }
      value={locale}
    />
  );
}

export default function App() {
  const { locale } = useLocaleContext();
  const example = useExample();
  useLayoutEffect(() => {
    document.documentElement.lang = locale === 'fb-HX' ? 'en' : locale;
    document.documentElement.dir = getLocaleDirection(locale);
  }, [locale]);

  return (
    <>
      <Header
        actions={<SiteLanguage />}
        brand={
          <a dir="ltr" href="#">
            <img alt="" height="30" src="/favicon.svg" width="30" />
            <Holo>fbtee</Holo>
          </a>
        }
        github={github}
        menuLabel={fbs('Menu', 'Site navigation button')}
      >
        <Navigation />
      </Header>
      <main className="wrap">
        <div className="hero">
          <div className="intro">
            <h1>
              <fbt desc="Hero headline">
                Translations <span>in your JSX.</span>
              </fbt>
            </h1>
            <p>
              <fbt desc="Framework overview">
                fbtee extracts translatable text directly from your JavaScript and React code
                without translation keys.
              </fbt>
            </p>
            <div className="actions">
              <a
                className="nkzw-button"
                data-nkzw-motion="subtle"
                data-size="large"
                href="#getting-started"
              >
                <fbt desc="Get started button label">Get started</fbt>
                <ArrowRightIcon weight="bold" />
              </a>
              <Command text="npm install fbtee" />
            </div>
          </div>
          <Ribbon changeLanguage={example.changeLanguage} locale={example.runtime.locale} />
        </div>
        <Demo {...example} />
        <Guide />
      </main>
      <Footer
        brand={
          <a className="nkzw-nakazawa" href="https://nakazawa.tech">
            <Holo variant="opal">{maintainer}</Holo>
          </a>
        }
        credit={
          <fbt desc="Footer credit">
            Originally created by <bdi>Facebook</bdi> • Maintained by{' '}
            <a dir="ltr" href="https://nakazawa.tech">
              Nakazawa Tech
            </a>
          </fbt>
        }
        github={github}
        id="footer"
      >
        <Navigation />
      </Footer>
    </>
  );
}
