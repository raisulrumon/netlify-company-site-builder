const test = require('node:test');
const assert = require('node:assert/strict');
const {
  escapeHtml,
  extractVerificationContent,
  parseRawHeadTags,
  generateCompanySiteHtml
} = require('../src/generator');

test('escapeHtml escapes special HTML characters', () => {
  assert.equal(
    escapeHtml('<script>"alert(\'x\')" & more</script>'),
    '&lt;script&gt;&quot;alert(&#39;x&#39;)&quot; &amp; more&lt;/script&gt;'
  );
});

test('parseRawHeadTags safely parses meta and link tags and strips event handlers', () => {
  const input = `
    <meta name="facebook-domain-verification" content="abc123" onload="alert(1)">
    <meta property="og:locale" content="bn_BD" />
    <script>alert('evil')</script>
    <link rel="icon" href="/favicon.ico">
  `;
  const parsed = parseRawHeadTags(input);
  assert.deepEqual(parsed, [
    '<meta name="facebook-domain-verification" content="abc123">',
    '<meta property="og:locale" content="bn_BD">',
    '<link rel="icon" href="/favicon.ico">'
  ]);
});

test('parseRawHeadTags falls back to key: value lines when no tags are present', () => {
  const parsed = parseRawHeadTags('theme-color: #4f46e5\nauthor = Dhaka Tech');
  assert.deepEqual(parsed, [
    '<meta name="theme-color" content="#4f46e5">',
    '<meta name="author" content="Dhaka Tech">'
  ]);
});

test('generateCompanySiteHtml requires companyName, address, and phone', () => {
  assert.throws(() => generateCompanySiteHtml({ address: 'Dhaka', phone: '017' }), /Company name/);
  assert.throws(() => generateCompanySiteHtml({ companyName: 'Acme', phone: '017' }), /address/);
  assert.throws(() => generateCompanySiteHtml({ companyName: 'Acme', address: 'Dhaka' }), /phone/);
});

test('generateCompanySiteHtml injects company info, customMetaTags, and rawHeadTags into <head>', () => {
  const result = generateCompanySiteHtml({
    companyName: 'Padma Traders & Co.',
    address: '12 Motijheel, Dhaka',
    phone: '+880 1711-223344',
    theme: 'emerald',
    meta: {
      title: 'Padma Traders Home',
      description: 'Best wholesale supplier',
      googleVerification: 'google-code-999'
    },
    customMetaTags: [
      { attrType: 'property', key: 'og:site_name', content: 'Padma Traders' }
    ],
    rawHeadTags: '<meta name="msvalidate.01" content="bing-123">'
  });

  assert.match(result.headSection, /<title>Padma Traders Home<\/title>/);
  assert.match(result.headSection, /<meta name="google-site-verification" content="google-code-999">/);
  assert.match(result.headSection, /<meta property="og:site_name" content="Padma Traders">/);
  assert.match(result.headSection, /<meta name="msvalidate.01" content="bing-123">/);
  assert.match(result.html, /Padma Traders &amp; Co\./);
  assert.match(result.html, /12 Motijheel, Dhaka/);
  assert.match(result.html, /href="tel:\+8801711223344"/);
  assert.equal(result.sha1.length, 40);
});

test('extractVerificationContent extracts content from pasted meta tag and generates full engineering site', () => {
  assert.equal(
    extractVerificationContent('<meta name="facebook-domain-verification" content="3n5eiy1440z60eqo1xmlb5tt23idix" />'),
    '3n5eiy1440z60eqo1xmlb5tt23idix'
  );

  const result = generateCompanySiteHtml({
    companyName: 'Build Safe Engineering',
    address: 'Flat-1G, Saleh Mansion, 3/10 Naya Paltan, Dhaka 1000',
    phone: '+880 1340741368',
    theme: 'amber',
    meta: {
      facebookVerification: '<meta name="facebook-domain-verification" content="3n5eiy1440z60eqo1xmlb5tt23idix" />'
    }
  });

  assert.match(
    result.headSection,
    /<head>\n  <meta name="facebook-domain-verification" content="3n5eiy1440z60eqo1xmlb5tt23idix">/
  );
  assert.match(result.html, /Comprehensive Engineering &amp; Safety Services/);
  assert.match(result.html, /Featured Engineering &amp; Safety Projects/);
  assert.match(result.html, /What Our Clients Say/);
  assert.match(result.html, /Frequently Asked Questions/);
  assert.match(result.html, /id="services"/);
  assert.match(result.html, /id="projects"/);
  assert.match(result.html, /id="about"/);
  assert.match(result.html, /id="reviews"/);
  assert.match(result.html, /id="faq"/);
  assert.match(result.html, /id="contact"/);
  assert.match(result.html, /data-netlify="true"/);
});

test('generateCompanySiteHtml supports editorial, minimal, and industrial layout variants', () => {
  const base = {
    companyName: 'Apex Tech Studio',
    address: 'Banani, Dhaka',
    phone: '+8801700000000',
    industry: 'it'
  };

  const editorial = generateCompanySiteHtml({ ...base, variant: 'editorial', theme: 'teal' });
  assert.match(editorial.html, /class="hero hero-editorial"/);
  assert.match(editorial.html, /Featured Digital Deployments/);

  const minimal = generateCompanySiteHtml({ ...base, variant: 'minimal', theme: 'slate' });
  assert.match(minimal.html, /class="hero hero-minimal"/);

  const industrial = generateCompanySiteHtml({ ...base, variant: 'industrial', theme: 'crimson' });
  assert.match(industrial.html, /class="hero hero-industrial"/);
});

test('generateCompanySiteHtml supports new categories and optional EIN/Tax and License fields', () => {
  const withTax = generateCompanySiteHtml({
    companyName: 'Delta Legal & Tax Advisory',
    address: 'Gulshan 2, Dhaka',
    phone: '+8801711998877',
    industry: 'legal',
    einTaxId: 'EIN 98-7654321',
    regNumber: 'TL-2026-4455'
  });
  assert.match(withTax.html, /Legal, Tax &amp; Advisory Services/);
  assert.match(withTax.html, /EIN 98-7654321/);
  assert.match(withTax.html, /TL-2026-4455/);
  assert.match(withTax.headSection, /"taxID":"EIN 98-7654321"/);

  const withoutTax = generateCompanySiteHtml({
    companyName: 'Bright Future Academy',
    address: 'Mirpur, Dhaka',
    phone: '+8801811223344',
    industry: 'education'
  });
  assert.match(withoutTax.html, /Programs &amp; Training Tracks/);
  assert.doesNotMatch(withoutTax.html, /EIN \/ Tax ID/);
  assert.doesNotMatch(withoutTax.html, /License \/ Reg\. No\./);
});

test('generateCompanySiteHtml applies selected country geo meta tags, locale, and tax label', () => {
  const usSite = generateCompanySiteHtml({
    companyName: 'Liberty Builders LLC',
    address: '500 5th Ave, New York, NY',
    phone: '+1 212-555-0199',
    country: 'US',
    einTaxId: '12-3456789'
  });
  assert.match(usSite.headSection, /<meta property="og:locale" content="en_US">/);
  assert.match(usSite.headSection, /<meta name="geo.region" content="US">/);
  assert.match(usSite.headSection, /<meta name="geo.placename" content="United States">/);
  assert.match(usSite.headSection, /"addressCountry":"US"/);
  assert.match(usSite.html, /United States/);
  assert.match(usSite.html, /EIN \/ Tax ID/);

  const uaeSite = generateCompanySiteHtml({
    companyName: 'Gulf Horizon Trading',
    address: 'Business Bay, Dubai',
    phone: '+971 50-000-0000',
    country: 'AE',
    einTaxId: 'TRN-100200300'
  });
  assert.match(uaeSite.headSection, /<meta name="geo.region" content="AE">/);
  assert.match(uaeSite.html, /TRN \/ Tax ID/);
  assert.match(uaeSite.html, /United Arab Emirates/);
});
