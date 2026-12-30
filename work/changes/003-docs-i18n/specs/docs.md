# Delta — docs

## Purpose
What the documentation site at <https://razcue.github.io/blue-css/> offers its readers, in English
and Spanish.

## ADDED Requirements

### docs.R1 — Every page in both languages
The docs site shall serve every page in English under `/en` and in Spanish under `/es`, with the same path after the language.

#### docs.R1.S1 — All pages @many
- Given the English pages in the docs
- When the site is built
- Then each one exists at the same path under `/en` and under `/es`

#### docs.R1.S2 — Change language on a page @simple
- Given a reader on `/en/recipes/forms`
- When they choose Español
- Then `/es/recipes/forms` opens

#### docs.R1.S3 — Page without a translation @exception
- Given a new English page without a Spanish one
- When the docs tests run
- Then they fail and name the page

### docs.R2 — Root address
When a visitor opens the site's root address, the docs site shall send them to the home page in their browser's language, or in English when it is not Spanish.

#### docs.R2.S1 — Browser in Spanish @simple
- Given a browser set to Spanish from Mexico
- When it opens `/blue-css/`
- Then the Spanish home page is shown

#### docs.R2.S2 — Another language @boundary
- Given a browser set to French only
- When it opens `/blue-css/`
- Then the English home page is shown

#### docs.R2.S3 — JavaScript disabled @exception
- Given a browser without JavaScript
- When it opens `/blue-css/`
- Then the English home page is shown

### docs.R3 — Earlier addresses
When a visitor opens a page address from before the languages, the docs site shall send them to the English page.

#### docs.R3.S1 — Earlier link @simple
- Given a link to `/blue-css/recipes/forms`
- When it is opened
- Then `/blue-css/en/recipes/forms` is shown

#### docs.R3.S2 — Link to a section @boundary
- Given a link to `/blue-css/recipes/forms#choices`
- When it is opened
- Then the English page opens at that section

#### docs.R3.S3 — Unknown address @exception
- Given a link to `/blue-css/recipes/nothing`
- When it is opened
- Then the "not found" page is shown

### docs.R4 — Current translations
If an English page changed after its Spanish translation, then the docs tests shall fail and name the page.

#### docs.R4.S1 — English page edited @exception
- Given a Spanish page made from an earlier version of its English page
- When the docs tests run
- Then they fail and name the page

#### docs.R4.S2 — Code differs @boundary
- Given a Spanish page with a code block that differs from the English one
- When the docs tests run
- Then they fail and name the page

### docs.R5 — One language per page
While a reader is on a page under `/es`, the docs site shall show its interface text in Spanish and link only to Spanish pages of the docs.

#### docs.R5.S1 — Text from components @many
- Given the Spanish home, recipe and reference pages
- When they are shown
- Then the size meter, live example captions, tables, header and footer are in Spanish

#### docs.R5.S2 — Internal links @boundary
- Given every link between docs pages in the Spanish pages
- When the site is built
- Then each one opens an existing page under `/es`

### docs.R6 — Search engines
The docs site shall declare on every page its own address and its equivalent in the other language.

#### docs.R6.S1 — Language alternatives @interface
- Given `/en/recipes/forms`
- When its HTML is read
- Then its canonical address is itself and its alternatives are the English and Spanish addresses, all under `/blue-css/`

#### docs.R6.S2 — Sitemap @many
- Given the built site
- When `/blue-css/sitemap.xml` is followed
- Then it leads to every page in both languages, each once, with its real address

### docs.R7 — Text for AI agents
The docs site shall list each English page once in `llms.txt` and `llms-full.txt`, without the Spanish pages.

#### docs.R7.S1 — No duplicates @many
- Given the built site
- When `llms.txt` is read
- Then every English page appears once, with a working address, and no Spanish page appears

### docs.R8 — Page views
The published docs site shall count each page a reader opens in Umami, without cookies.

#### docs.R8.S1 — Script on every page @many
- Given the production build
- When the HTML of each page in both languages is read
- Then the Umami script is there once, limited to `razcue.github.io`

#### docs.R8.S2 — Moving between pages @simple
- Given a reader on `/en` of the published site
- When they open another page through a link
- Then a second page view is counted, with the new address

#### docs.R8.S3 — Outside the published site @boundary
- Given the site on another domain or in development
- When a page is opened
- Then nothing is sent to Umami

### docs.R9 — Link previews
The docs site shall give every page a title, a description and an existing image for link previews, as Open Graph and Twitter tags.

#### docs.R9.S1 — Every page @many
- Given the built site
- When the HTML of each page is read
- Then it has the six tags, and the image is one of the published files

#### docs.R9.S2 — Address that redirects @boundary
- Given a shared link to `/blue-css/` or to `/blue-css/recipes/forms`
- When an app reads it without following the redirect
- Then it finds the preview of the page the address opens
