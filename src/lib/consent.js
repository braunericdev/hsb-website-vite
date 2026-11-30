// Cookie-Einwilligung (ersetzt Cookiebot) - selbst gehostet über vanilla-cookieconsent 3.1.0.
//
// Verhalten bewusst identisch zum bisherigen Cookiebot-Setup (data-blockingmode="auto", live
// gemessen): Vor der Einwilligung wird KEIN Google-Skript geladen und kein Tracking-Aufruf
// gesendet. Erst nach Zustimmung lädt gtag.js und es werden die freigegebenen Tags
// konfiguriert; zusätzlich wird Google Consent Mode v2 mit den passenden Signalen gesetzt
// (Default "denied" steht inline im <head>, siehe src/components/consent-head.html).
//
// Kategorien:
//   necessary  - nur das eigene Einwilligungs-Cookie (cc_cookie), immer aktiv
//   analytics  - Google Analytics 4 (G-E9G1RR3GSR)
//   marketing  - Google Ads Conversion-Tracking & Remarketing (AW-17931737581)
//
// Widerruf: Wird eine zuvor erlaubte Kategorie abgewählt, werden deren Cookies gelöscht und die
// Seite neu geladen - damit ist ein bereits geladenes gtag.js sicher wieder weg.
import * as CookieConsent from 'vanilla-cookieconsent';
import 'vanilla-cookieconsent/dist/cookieconsent.css';

const ADS_ID = 'AW-17931737581';
const GA_ID = 'G-E9G1RR3GSR';

// Bei Text- oder Dienständerungen im Banner hochzählen - alle Besucher werden dann erneut gefragt.
const REVISION = 1;

// Optionaler Einwilligungsnachweis: URL eines SEPARATEN n8n-Webhooks (nicht der Kontakt-Workflow).
// Leer = aus. Versand per sendBeacon (fire-and-forget): ein Fehler oder Ausfall des Servers hat
// keinerlei Auswirkung auf die Seite, es wird nicht gewartet und nicht erneut versucht.
const CONSENT_LOG_URL = '';

// Cookies, die Google setzt - auf Haupt- und www-Domain, damit Löschen beim Widerruf sicher greift
const googleCookies = (pattern) => [
    { name: pattern },
    { name: pattern, domain: '.hausmeisterservice-braun.de' },
];

let gtagGeladen = false;
const konfiguriert = new Set();

function ladeGtag(id) {
    if (gtagGeladen) return;
    gtagGeladen = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(script);
}

function konfiguriere(id) {
    if (konfiguriert.has(id)) return;
    konfiguriert.add(id);
    window.gtag('config', id);
}

function wendeEinwilligungAn() {
    if (typeof window.gtag !== 'function') return;
    const statistik = CookieConsent.acceptedCategory('analytics');
    const marketing = CookieConsent.acceptedCategory('marketing');

    window.gtag('consent', 'update', {
        analytics_storage: statistik ? 'granted' : 'denied',
        ad_storage: marketing ? 'granted' : 'denied',
        ad_user_data: marketing ? 'granted' : 'denied',
        ad_personalization: marketing ? 'granted' : 'denied',
    });

    // Nur laden/konfigurieren, was erlaubt ist - ohne Einwilligung bleibt gtag.js ungeladen
    if (marketing) {
        ladeGtag(ADS_ID);
        konfiguriere(ADS_ID);
    }
    if (statistik) {
        ladeGtag(GA_ID);
        konfiguriere(GA_ID);
    }
}

function protokolliere(cookie) {
    if (!CONSENT_LOG_URL || !navigator.sendBeacon) return;
    try {
        const eintrag = {
            consentId: cookie.consentId,
            zeitpunkt: cookie.lastConsentTimestamp,
            erstmals: cookie.consentTimestamp,
            kategorien: cookie.categories,
            revision: cookie.revision,
            seite: location.pathname,
        };
        navigator.sendBeacon(CONSENT_LOG_URL, new Blob([JSON.stringify(eintrag)], { type: 'text/plain' }));
    } catch (fehler) {
        // Nachweis ist optional - darf die Seite nie beeinträchtigen
    }
}

/** true, wenn Google-Ads-Tracking erlaubt ist (für das Conversion-Event beim Formular-Absenden) */
export const marketingErlaubt = () => CookieConsent.acceptedCategory('marketing');

export function setupConsent() {
    CookieConsent.run({
        revision: REVISION,
        cookie: { name: 'cc_cookie', expiresAfterDays: 182 },
        guiOptions: {
            consentModal: { layout: 'bar inline', position: 'bottom', equalWeightButtons: true, flipButtons: false },
            preferencesModal: { layout: 'box', equalWeightButtons: true, flipButtons: false },
        },
        categories: {
            necessary: { enabled: true, readOnly: true },
            analytics: {
                autoClear: { cookies: googleCookies(/^_ga/), reloadPage: true },
            },
            marketing: {
                autoClear: { cookies: [...googleCookies(/^_gcl/), ...googleCookies(/^_gac/)], reloadPage: true },
            },
        },
        onConsent: () => wendeEinwilligungAn(),
        onChange: ({ cookie }) => {
            wendeEinwilligungAn();
            protokolliere(cookie);
        },
        onFirstConsent: ({ cookie }) => protokolliere(cookie),
        language: {
            default: 'de',
            translations: {
                de: {
                    consentModal: {
                        title: 'Cookies & Datenschutz',
                        description: 'Mit Ihrer Einwilligung nutzen wir Google Analytics und Google Ads. Ändern oder widerrufen können Sie das jederzeit unter „Cookie-Einstellungen“ unten auf der Seite.',
                        acceptAllBtn: 'Alle akzeptieren',
                        acceptNecessaryBtn: 'Nur notwendige',
                        showPreferencesBtn: 'Einstellungen',
                        footer: '<a href="/datenschutz/">Datenschutz</a> <a href="/impressum/">Impressum</a>',
                    },
                    preferencesModal: {
                        title: 'Cookie-Einstellungen',
                        acceptAllBtn: 'Alle akzeptieren',
                        acceptNecessaryBtn: 'Nur notwendige',
                        savePreferencesBtn: 'Auswahl speichern',
                        closeIconLabel: 'Schließen',
                        sections: [
                            {
                                description: 'Hier entscheiden Sie, welche Dienste wir verwenden dürfen. Ihre Einwilligung ist freiwillig und kann jederzeit mit Wirkung für die Zukunft widerrufen werden. Mehr dazu in unserer <a href="/datenschutz/">Datenschutzerklärung</a>.',
                            },
                            {
                                title: 'Notwendig',
                                description: 'Speichert Ihre Cookie-Auswahl (Cookie „cc_cookie“, 6 Monate). Ohne diese Information müssten wir Sie bei jedem Seitenaufruf erneut fragen.',
                                linkedCategory: 'necessary',
                            },
                            {
                                title: 'Statistik',
                                description: 'Google Analytics der Google Ireland Limited hilft uns zu verstehen, wie Besucher unsere Website nutzen (z. B. aufgerufene Seiten, Verweildauer). Cookies: „_ga“, „_ga_*“ (bis zu 2 Jahre). Dabei können Daten an Google LLC in den USA übermittelt werden.',
                                linkedCategory: 'analytics',
                            },
                            {
                                title: 'Marketing',
                                description: 'Google Ads der Google Ireland Limited misst, ob eine Anfrage über eine unserer Anzeigen zustande kam (Conversion-Tracking), und ermöglicht es, Besuchern unserer Website passende Anzeigen zu zeigen (Remarketing). Cookies: „_gcl_au“ u. a. (bis zu 90 Tage). Dabei können Daten an Google LLC in den USA übermittelt werden.',
                                linkedCategory: 'marketing',
                            },
                        ],
                    },
                },
            },
        },
    });
}
