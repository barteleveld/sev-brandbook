# SEV — Eén club. Een leven lang.

Een volledig zelfstandige, offline conceptwebsite voor het toekomstverhaal van SEV Leidschendam.

## Openen

Dubbelklik op `OPEN-SEV-WEBSITE.bat` of open `index.html` rechtstreeks in een moderne browser.

Er is geen installatie, internetverbinding of lokale server nodig.

## Onderhoud en kwaliteitscontrole

`styles.css` bevat de basisvormgeving en responsive regels, met samengevoegde selectors. `components.css` bevat de afzonderlijke geschiedenis- en Avond4Daagse-scènes, toegankelijkheid en de geanimeerde veldtekening bij de waarden. `script.js` verzorgt uitsluitend aanvullende interactie; tekst en cijfers blijven zonder JavaScript leesbaar.

De reizende bal is volledig verwijderd. Kaarten ondersteunen Enter, Spatie en Escape. Bij de tijdlijn werken ook de pijltjestoetsen, Home en End; de navigatiepijlen worden uitgeschakeld aan de uiteinden. De voorkeur ‘minder beweging’ kan tijdens het bezoek worden gewijzigd.

De browsercontrole staat in `tests/reliability.cjs`. Voer `node --test tests/reliability.cjs` uit vanuit deze map. De controle gebruikt Playwright en lokaal Chrome (in deze werkomgeving is Playwright gebundeld aanwezig) en test vier schermbreedtes, alle kaarten, de fotodialoog, de twee fotoscènes, verminderde beweging en een bezoek zonder JavaScript. Controlebeelden worden buiten de website opgeslagen in `.quality/brandbook`.

Lokale wijzigingen worden alleen op expliciet verzoek naar GitHub gepubliceerd; Vercel volgt de hoofdbranch.

## Inhoudelijke status

De website is een visueel concept op basis van de verzamelde projectinput. Getallen, ambities en formuleringen moeten vóór eventuele publicatie bestuurlijk worden gecontroleerd.

De actieve fotografieset bestaat uit tien door de gebruiker aangeleverde sfeerbeelden. Ze verbeelden achtereenvolgens de hele club, peuters, jeugd, vrouwen, senioren, G-voetbal, zaalvoetbal, Walking Football, De Veste/vrijwilligers en de maatschappelijke club.

Het hoofdstuk `Geschiedenis` gebruikt lokaal opgeslagen historisch beeldmateriaal van de SEV-clubpagina van De Haagse Voetbalhistorie. De bron wordt onder het hoofdstuk expliciet vermeld en gelinkt.
