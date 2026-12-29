# Credits

## Data

The positions of the six Milan campuses below come from the Italian civic address registry, published by [OpenAddresses](https://openaddresses.io) and read from [Overture Maps](https://overturemaps.org) release 2026-12-16.0, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The positions of the made-up homes are invented.

| University | Address | Overture record |
|---|---|---|
| Politecnico di Milano | Piazza Leonardo da Vinci 32 | `ff7680fe-e128-4ead-856f-be05b2266ae7` |
| Università degli Studi di Milano | Via Festa del Perdono 7 | `3873f550-63c8-41d7-966c-545506e67dd0` |
| Università Bocconi | Via Roberto Sarfatti 25 | `a47e4194-67cb-46f4-b327-116af5f14729` |
| Università di Milano-Bicocca | Piazza dell'Ateneo Nuovo 1 | `578871fd-8dab-4428-b0d3-1ba81f0de6f9` |
| Università Cattolica | Largo Fra Agostino Gemelli 1 | `4da46c96-aa89-4bb1-a102-757b7d166f14` |
| IULM | Via Carlo Bo 1 | `92be909f-719b-405a-8929-d57e68e2c8ee` |


## Pictures

**The people in the demo are invented and their photos are generated with AI.** They do not show real people, and any resemblance is accidental. Mission, city and feed pictures are generated with AI or come from Wikimedia Commons (listed below). **An illustration shows a theme, never the place in the post**; where the feed shows the real place, it is a photo from Wikimedia Commons, credited under the post and below. Until a photo is generated, the app shows a drawing made by our own script under the same file name.

| Files | What they are | Made by |
|---|---|---|
| `public/plans/*.webp` | One picture per plan of the catalogue, 100. **All still placeholders** | Drawings by `scripts/make-placeholders.mjs`, to be replaced by AI pictures from the prompts in `docs/IMAGES.json` |
| `public/market/*.webp` | One picture per sample listing of UniMarket, 100. **All still placeholders** | Drawings by `scripts/make-placeholders.mjs`, to be replaced by AI pictures from the prompts in `docs/IMAGES.json` |
| `public/demo/people/*.webp` | 222 portraits of invented people | Drawings by `scripts/make-placeholders.mjs`, replaced by AI photos from the prompts in `docs/IMAGES.json` |
| `public/missions/*.webp` | One picture per mission | Same |
| `public/cities/*.webp` | One poster per city | Same |
| `public/feed/posts/*.webp` | One picture per post of the feed: 18 real photos (below) and 62 illustrations | Wikimedia Commons, or the same as above |
| `public/sample-portal.svg` | The sample "university portal" of the simulated student check: an invented university | Our own |
| `public/icon.svg` | The app icon | Our own |
| `public/housing/*.svg` | Drawings of the made-up homes in the Housing demo. No real home | Our own |

The prompts are written by `scripts/images.mjs` and ask for fictional people who do not resemble anyone real or famous. Drawings of missions use [Lucide](https://lucide.dev) icons (ISC).

### Real photos in the feed

Cropped and compressed from the originals.

| Post | Author | Licence |
|---|---|---|
| [bangkok-lumphini](https://commons.wikimedia.org/wiki/File:Parque_Lumphini,_Bangkok,_Tailandia,_2013-08-22,_DD_01.jpg) | Diego Delso | CC BY-SA 3.0 |
| [bangkok-onlokyun](https://commons.wikimedia.org/wiki/File:%E0%B8%AD%E0%B8%AD%E0%B8%99_%E0%B8%A5%E0%B9%8A%E0%B8%AD%E0%B8%81_%E0%B8%AB%E0%B8%A2%E0%B8%B8%E0%B9%88%E0%B8%99_ON_LOK_YUN_-_front_facade_(Cropped).jpg) | Chainwit. | CC BY-SA 4.0 |
| [berlin-drachenberg](https://commons.wikimedia.org/wiki/File:Drachenberg-Kuppe_Berlin_2011.jpg) | Chrischerf | CC BY-SA 3.0 |
| [berlin-maybachufer](https://commons.wikimedia.org/wiki/File:Berlin_Wochenmarkt_Maybachufer-20241206-RM-151828.jpg) | Reinhold Möller Ermell | CC BY-SA 4.0 |
| [berlin-mustafas](https://commons.wikimedia.org/wiki/File:Warteschlange_an_Mustafa%27s_Gem%C3%BCse_Kebap_(Berlin,_2018).jpg) | JoachimKohler-HB | CC BY-SA 4.0 |
| [copenhagen-thorvaldsens](https://commons.wikimedia.org/wiki/File:Thorvaldsens_Museum_back_01.jpg) | Leif Jørgensen | CC BY-SA 4.0 |
| [lisbon-afonso](https://commons.wikimedia.org/wiki/File:Delicious_Bifana_Sandwich,_As_Bifana_do_Afonso_(49652989992).jpg) | Sonse | CC BY 2.0 |
| [madrid-sanfernando](https://commons.wikimedia.org/wiki/File:Mercado_de_San_Fernando_(Madrid)_02.jpg) | Luis García (Zaqarbal) | CC BY-SA 3.0 |
| [milan-luini](https://commons.wikimedia.org/wiki/File:Panzerotti_Luini_Milano,_Italy_-_Shop_sign.jpg) | Rodrigo Pereira da S… | CC BY-SA 3.0 |
| [milan-monumentale](https://commons.wikimedia.org/wiki/File:Cimitero_Monumentale_(Milan)_-_Tomba_Campari_(1).jpg) | Pierre André Leclercq | CC BY-SA 4.0 |
| [mumbai-oval](https://commons.wikimedia.org/wiki/File:Oval_Maidan,_Mumbai_(16845311116).jpg) | Jean-Pierre Dalbéra from Paris, France | CC BY 2.0 |
| [newyork-sunset-park](https://commons.wikimedia.org/wiki/File:Sunset_Park_(16471p).jpg) | Rhododendrites | CC BY-SA 4.0 |
| [newyork-ucb](https://commons.wikimedia.org/wiki/File:11.4.10UprightCitizensBrigadeTheatreByLuigiNovi1.jpg) | Nightscream | CC BY 3.0 |
| [paris-ceinture](https://commons.wikimedia.org/wiki/File:Paris_15e_Petite_Ceinture_promenade.jpg) | Myrabella | CC BY-SA 3.0 |
| [tokyo-fuunji](https://commons.wikimedia.org/wiki/File:Chicken_Gyokai_Tsukemen_@_Fuunji_@_Shinjuku_(11324125335).jpg) | Guilhem Vellut from Annecy, France | CC BY 2.0 |
| [tokyo-metropolitan-view](https://commons.wikimedia.org/wiki/File:Tokyo_Metropolitan_Government_Building_No.1_-_Shinjuku,_Tokyo_-_DSC05442.jpg) | Daderot | CC0 |
| [tokyo-minowabashi](https://commons.wikimedia.org/wiki/File:Minowabashi_Station_-01.jpg) | Aimaimyi | CC BY-SA 3.0 |
| [tokyo-suehirotei](https://commons.wikimedia.org/wiki/File:Shinjuku_Suehirotei-1.jpg) | 江戸村のとくぞう | CC BY-SA 4.0 |

### Stock photos (missions and feed)

From Wikimedia Commons, cropped and compressed.

| Picture | Author | Licence |
|---|---|---|
| [mission-transport-pass](https://commons.wikimedia.org/wiki/File:THSR_entrance_ticket_gate_(East)_on_B1,_Taipei_Main_Station_20260708.jpg) | Bigmorr | CC BY-SA 4.0 |
| [mission-second-hand](https://commons.wikimedia.org/wiki/File:Marine_Thrift_Shop_provides_convenient,_affordable_shopping_to_SOFA_members_170110-M-TA471-002.jpg) | Cpl. Janessa Pon | Public domain |
| [mission-live-music](https://commons.wikimedia.org/wiki/File:Florian_Ophala_Wroclaw.jpg) | Ivanu | CC BY-SA 3.0 |
| [mission-madrid-latina](https://commons.wikimedia.org/wiki/File:(_Tapas_in_Spain,_Madrid_).jpg) | David Adam Kess | CC BY-SA 4.0 |
| [mission-copenhagen-swim](https://commons.wikimedia.org/wiki/File:Islands_Brygge_Harbour_Bath_-_diver.jpg) | Andy Smith from San Francisco, CA, USA | CC BY-SA 2.0 |
| [mission-copenhagen-rodgrod](https://commons.wikimedia.org/wiki/File:Rote_Gr%C3%BCtze_mit_Sahne-3.jpg) | Rote_Grütze_mit_Sahne.jpg: Like_the_Grand_Canyon from Bochum | CC BY 2.0 |
| [mission-paris-canal](https://commons.wikimedia.org/wiki/File:Paris_Canal_St-Martin_%C3%A9cluses_R%C3%A9collets_2013.jpg) | JLPC | CC BY-SA 3.0 |
| [mission-paris-cinema](https://commons.wikimedia.org/wiki/File:HK_KTD_%E4%B9%9D%E9%BE%8D%E7%81%A3_Kln_Bay_KITEC_%E4%B9%9D%E9%BE%8D%E7%81%A3%E5%9C%8B%E9%9A%9B%E5%B1%95%E8%B2%BF%E4%B8%AD%E5%BF%83_EMax_%E6%98%9F%E5%BD%B1%E5%8C%AF_Metroplex_Cinemas_red_seats_December_2022_Px3.jpg) | Yadmaua FREAIM 05066 | CC BY-SA 4.0 |
| [mission-paris-caf](https://commons.wikimedia.org/wiki/File:Fostering_Paperwork_-_49533805007.jpg) | perpetual.fostering | CC BY 2.0 |
| [mission-berlin-doner](https://commons.wikimedia.org/wiki/File:Chicken_D%C3%B6ner_in_Berlin.jpg) | Felipe Tofani | CC BY-SA 2.0 |
| [mission-lisbon-tram](https://commons.wikimedia.org/wiki/File:Tram_interior_in_Lisbon_-_18_mm.jpg) | Mathieu Marquer | CC BY-SA 2.0 |
| [mission-lisbon-ferry](https://commons.wikimedia.org/wiki/File:Cacilheiro.jpg) | Pedro Simões from Lisboa, Portugal | CC BY 2.0 |
| [mission-newyork-ferry](https://commons.wikimedia.org/wiki/File:Staten_Island_Ferry_terminal.jpg) | Daniel Schwen | CC BY-SA 4.0 |
| [mission-tokyo-arcade](https://commons.wikimedia.org/wiki/File:Tokyo_arcade_game.jpg) | Hawken King from Tokyo, Japan | CC BY 2.0 |
| [mission-tokyo-rakugo](https://commons.wikimedia.org/wiki/File:Rakugo-sanmafestival.jpg) | vera46 | CC BY 2.0 |
| [mission-tokyo-taiso](https://commons.wikimedia.org/wiki/File:Rajitaiso_sign_and_phone_booth_Nov_04_2019_04-16PM.jpeg) | Nesnad | CC BY 4.0 |
| [mission-bangkok-boat](https://commons.wikimedia.org/wiki/File:Bangkok_river_boat_taxi,_Khlong_Saen_Saep,_Bangkok,_Thailand.jpg) | Vyacheslav Argenberg | CC BY 4.0 |
| [mission-bangkok-spicy](https://commons.wikimedia.org/wiki/File:Som_Tam_green_papaya_salad,_Bangkok,_Thailand.jpg) | Vyacheslav Argenberg | CC BY 4.0 |
| [mission-mumbai-necklace](https://commons.wikimedia.org/wiki/File:Marine_drive,_Mumbai,_India.jpg) | (WT-en) Ravikiran r at English Wikivoyage | CC BY-SA 4.0 |
| [mission-mumbai-sassoon](https://commons.wikimedia.org/wiki/File:David_Sassoon_Library.jpg) | Joe Ravi | CC BY-SA 3.0 |
| [mission-five-words](https://commons.wikimedia.org/wiki/File:Notes_on_a_napkin.jpg) | Andrew Gray | CC BY-SA 3.0 |
| [mission-loud-bar](https://commons.wikimedia.org/wiki/File:Watching_football_in_jersey_(Unsplash).jpg) | Hiam Augustinho hiamaugustinho | CC0 |
| [mission-slow-run](https://commons.wikimedia.org/wiki/File:World_Balance_Speed_Runners_M,_2024.jpg) | Bagoto | CC BY-SA 4.0 |
| [post-milan-hangarbicocca](https://commons.wikimedia.org/wiki/File:HangarBicocca,_vue_du_haut_du_Hangar.jpg) | The42grabber | CC BY-SA 4.0 |
| [post-milan-montestella](https://commons.wikimedia.org/wiki/File:Monte_stella_027.JPG) | Yorick39 | CC BY-SA 3.0 |
| [post-milan-quadronno](https://commons.wikimedia.org/wiki/File:Salumeria_Ovello_-_Stierch_03.jpg) | Missvain | CC BY 4.0 |
| [post-madrid-bigmama](https://commons.wikimedia.org/wiki/File:Len_Skeat_at_Upwell_Jazz_Club_-_Feb_2020.jpg) | CookipediaChef | CC BY-SA 4.0 |
| [post-madrid-sangines](https://commons.wikimedia.org/wiki/File:Chocolater%C3%ADa_San_Gin%C3%A9s_(10512648395).jpg) | WeI-chieh Chiu from Taipei, Taiwan | CC BY-SA 2.0 |
| [post-madrid-rastro](https://commons.wikimedia.org/wiki/File:Rastro_-_Ribera_de_Curtidores_-_Madrid_01.jpg) | Javier Perez Montes | CC BY-SA 4.0 |
| [post-copenhagen-brygge](https://commons.wikimedia.org/wiki/File:Danemark,_Copenhague,_Havnebadet_Islands_Brygge,_(bain_de_port_des_%C3%8Eles_Brygge)_dans_le_Sydhavnen,_du_c%C3%B4t%C3%A9_de_l%27%C3%AEle_d%27Amager_(33207947806).jpg) | Marie Thérèse Hébert & Jean Robert Thibault from Québec, Can | CC BY-SA 2.0 |
| [post-copenhagen-lafontaine](https://commons.wikimedia.org/wiki/File:D%C3%8DA_INTERNACIONAL_DEL_JAZZ_2020.jpg) | Secretaría de Cultura Ciudad de México | CC BY 2.0 |
| [post-copenhagen-schonnemann](https://commons.wikimedia.org/wiki/File:Sild.jpg) | Flickr user: cyclone bill http://cyclonebill.blogspot.com/ | CC BY-SA 2.0 |
| [post-copenhagen-tower](https://commons.wikimedia.org/wiki/File:Kopenhagen_(DK),_Runder_Turm_--_2017_--_1438.jpg) | Dietmar Rabich | CC BY-SA 4.0 |
| [post-paris-miam-miam](https://commons.wikimedia.org/wiki/File:Sandwich_on_a_cutting_board.jpg) | Revital Salomon | CC BY-SA 4.0 |
| [post-paris-huchette](https://commons.wikimedia.org/wiki/File:Le_Caveau_de_la_Huchette.jpg) | Richardprins | CC0 |
| [post-paris-supersonic](https://commons.wikimedia.org/wiki/File:Chavez_-_Alexandra_Palace_260512.jpg) | Black Kite | CC BY-SA 3.0 |
| [post-paris-vanves](https://commons.wikimedia.org/wiki/File:March%C3%A9_aux_puces_de_la_porte_de_Vanves_Paris.jpg) | Photo Claude TRUONG-NGOC | CC BY-SA 4.0 |
| [post-paris-champo](https://commons.wikimedia.org/wiki/File:Le_Champollion.JPG) | LPLT | CC BY-SA 3.0 |
| [post-berlin-tempelhof](https://commons.wikimedia.org/wiki/File:Tempelhofer_Feld_May_2021.jpg) | Coooohen | CC BY-SA 4.0 |
| [post-lisbon-belem](https://commons.wikimedia.org/wiki/File:Past%C3%A9is_de_Nata_Past%C3%A9is_de_Bel%C3%A9m_(3780458944).jpg) | Yusuke Kawasaki from Tokyo, Japan | CC BY 2.0 |
| [post-lisbon-principe-real](https://commons.wikimedia.org/wiki/File:JardimPrincipeReal2.JPG) | CorreiaPM | Public domain |
| [post-lisbon-zdb](https://commons.wikimedia.org/wiki/File:Inside_MAAT_Lisbon_%E2%80%93_Photography_Exhibit_in_the_Oval_Gallery_(54702984107).jpg) | Dale Cruse - 10M views from San Francisco, CA, USA | CC BY 4.0 |
| [post-lisbon-ladra](https://commons.wikimedia.org/wiki/File:Feira_da_Ladra,_Lisboa,_Jul_2024.jpg) | JnpoJuwan | CC0 |
| [post-lisbon-cais-sodre](https://commons.wikimedia.org/wiki/File:Old_Arsenal_da_Marinha_and_Doca_da_Caldeirinha,_Cais_do_Sodr%C3%A9,_Lisbon,_Portugal_julesvernex2.jpg) | Jules Verne Times Two | CC BY-SA 4.0 |
| [post-newyork-jalopy](https://commons.wikimedia.org/wiki/File:Folk_traditional_costume.jpg) | Phantography | CC BY-SA 4.0 |
| [post-newyork-ferry-terminal](https://commons.wikimedia.org/wiki/File:Staten_Island_Ferry_terminal.jpg) | Daniel Schwen | CC BY-SA 4.0 |
| [post-newyork-bronx-museum](https://commons.wikimedia.org/wiki/File:Bronx_Museum_Art_jeh.JPG) | Jim.henderson | Public domain |
| [post-bangkok-boatnoodles](https://commons.wikimedia.org/wiki/File:Noodle_Boat_in_Aberdeen_Promenade.JPG) | Ceeseven | CC BY-SA 4.0 |
| [post-bangkok-yaowarat](https://commons.wikimedia.org/wiki/File:Yaowarat_at_night_(32455695783).jpg) | Ninara from Helsinki, Finland | CC BY 2.0 |
| [post-mumbai-cafemadras](https://commons.wikimedia.org/wiki/File:Dosa,idli_and_bade.jpg) | Kanika bhardwaj | CC BY-SA 4.0 |
| [post-mumbai-g5a](https://commons.wikimedia.org/wiki/File:Baluji-shrivastav-cheltenham-jazz-festival-may-2025.jpg) | ChristopherJClarke | CC BY-SA 4.0 |
| [mission-madrid-churros](https://commons.wikimedia.org/wiki/File:Chocolater%C3%ADa_San_Gin%C3%A9s_(10512648395).jpg) | WeI-chieh Chiu from Taipei, Taiwan | CC BY-SA 2.0 |
| [mission-bangkok-yaowarat](https://commons.wikimedia.org/wiki/File:Coming_Through_(Unsplash).jpg) | Ryan Tang ryz0n | CC0 |
| [mission-lisbon-pasteis](https://commons.wikimedia.org/wiki/File:Tart_telur_Portugis_(Past%C3%A9is_de_nata)_20230409_194702.jpg) | Wiki Farazi | CC0 |
| [mission-lisbon-ladra](https://commons.wikimedia.org/wiki/File:Feira_da_ladra.jpg) | Carlos Luis M C da Cruz | Public domain |
| [city-newyork](https://commons.wikimedia.org/wiki/File:Brooklyn_Bridge_-_03.jpg) | Carlos Delgado | CC BY-SA 3.0 |
| [city-bangkok](https://commons.wikimedia.org/wiki/File:Khong_Bangkok_Noi.jpg) | Poonpun2016 | CC BY-SA 4.0 |
| [mission-zero-tourists](https://commons.wikimedia.org/wiki/File:Hof,_M%C3%A1rv%C3%A1nystrasse_44,_2026_Krisztinav%C3%A1ros.jpg) | Globetrotter19 | CC BY-SA 4.0 |
| [mission-last-stop](https://commons.wikimedia.org/wiki/File:An_empty_Train_at_Mishima_Station_2008-05-11.jpg) | Toby Oxborrow | CC BY-SA 2.0 |
| [mission-milan-panzerotto](https://commons.wikimedia.org/wiki/File:Panzerotti-01.jpg) | matthewreid | CC BY 2.0 |
| [mission-milan-tram](https://commons.wikimedia.org/wiki/File:Milan_Tram_line_1_(90159).jpg) | Ideophagous | CC BY-SA 4.0 |
| [mission-milan-dialect](https://commons.wikimedia.org/wiki/File:Mercato_rionale_di_Castegnato_-_formaggi.jpg) | Ensahequ | CC BY-SA 4.0 |
| [mission-copenhagen-smorrebrod](https://commons.wikimedia.org/wiki/File:Sm%C3%B8rrebr%C3%B8d_in_Copenhagen_01.jpg) | Kritzolina | CC BY-SA 4.0 |
| [mission-copenhagen-diamond](https://commons.wikimedia.org/wiki/File:The_Black_Diamond_Royal_Danish_Library_Copenhagen_Slotsholmen_2014_01.jpg) | Julian Herzog (Website) | CC BY 4.0 |
| [mission-berlin-tempelhof](https://commons.wikimedia.org/wiki/File:Aerial_view_of_Tempelhofer_Feld.jpg) | Olivier Cleynen | CC BY 4.0 |
| [mission-berlin-anmeldung](https://commons.wikimedia.org/wiki/File:Rotes_Rathaus,_Berlin-Mitte,_Fassadendetails_Ostseite,_160213,_ako.jpg) | Ansgar Koreng | CC BY 3.0 de |
| [mission-berlin-spati](https://commons.wikimedia.org/wiki/File:Sp%C3%A4tkauf_in_Berlin-Kreuzberg.jpg) | Nicolas Bouliane | CC BY-SA 4.0 |
| [mission-lisbon-fado](https://commons.wikimedia.org/wiki/File:Fado_during_MiniDebConf_Portugal_2023.jpg) | Mind Booster Noori | CC0 |
| [mission-newyork-bagel](https://commons.wikimedia.org/wiki/File:Montr%C3%A9al_bagel_with_lox.jpg) | Newmila | CC BY-SA 4.0 |
| [mission-newyork-chess](https://commons.wikimedia.org/wiki/File:Washington_Square_Park_Chess_Players_by_David_Shankbone.jpg) | David Shankbone | CC BY-SA 3.0 |
| [mission-newyork-idnyc](https://commons.wikimedia.org/wiki/File:Social_Distanced_Waiting_Room,_LSU_Healthcare,_New_Orleans,_Sept_2022_01.jpg) | Infrogmation of New Orleans | CC BY-SA 4.0 |
| [mission-newyork-comedy](https://commons.wikimedia.org/wiki/File:Stand-up_comedy_-_Stage_-_crop.jpg) | Carlos Delgado | CC BY-SA 3.0 |
| [mission-newyork-queens](https://commons.wikimedia.org/wiki/File:Momo_2.jpg) | Gaurav Dhwaj Khadka | CC BY-SA 4.0 |
| [mission-tokyo-ramen](https://commons.wikimedia.org/wiki/File:Ramen_Jump_002.jpg) | Ocdp | CC0 |
| [mission-tokyo-tram](https://commons.wikimedia.org/wiki/File:Toden_Arakawa_Line.jpg) | Drivephotographer | CC0 |
| [mission-bangkok-noodles](https://commons.wikimedia.org/wiki/File:Boat_noodles.jpg) | Flickr user Alpha | CC BY-SA 2.0 |
| [mission-bangkok-chatuchak](https://commons.wikimedia.org/wiki/File:Chatuchak_Park_(I).jpg) | This Photo was taken by Supanut Arunoprayote. Feel free to u | CC BY 4.0 |
| [mission-mumbai-maidan](https://commons.wikimedia.org/wiki/File:Azad_Maidan_in_Mumbai.jpg) | David.Clay.Photography | CC BY-SA 4.0 |
| [mission-mumbai-chorbazaar](https://commons.wikimedia.org/wiki/File:Antique_items_at_a_curio_shop_in_Colaba,_Mumbai,_India,_photo_taken_on_February_19,_2019.jpg) | Billjones94 | CC BY-SA 4.0 |
| [mission-mumbai-marathi](https://commons.wikimedia.org/wiki/File:Marigold_garlands,_Pak_Khlong_Talat_flower_market_Bangkok.jpg) | Gzzz | CC BY-SA 4.0 |
| [post-milan-lavandai](https://commons.wikimedia.org/wiki/File:Docked_boat_on_canal_Naviglio_Grande_in_Bernate_Ticino_(MI),_Lombardy,_Italy_-_2020-05-24.jpg) | Mænsard vokser | CC BY-SA 4.0 |
| [post-madrid-campana](https://commons.wikimedia.org/wiki/File:Bocadillo_de_calamares_22.jpg) | Xemenendura | CC BY-SA 4.0 |
| [post-madrid-tiopio](https://commons.wikimedia.org/wiki/File:Madrid_SkyLine_-_Cerro_del_T%C3%ADo_P%C3%ADo.jpg) | frankblacknoir | CC BY-SA 3.0 |
| [post-madrid-prado](https://commons.wikimedia.org/wiki/File:El_infante_Carlos_Mar%C3%ADa_Isidro_de_Borb%C3%B3n_(Museo_del_Prado).jpg) | Vicente López Portaña | Public domain |
| [post-copenhagen-grod](https://commons.wikimedia.org/wiki/File:Bowl_of_porridge_with_spoon.jpg) | Keypunch | CC BY-SA 3.0 |
| [post-copenhagen-bastard](https://commons.wikimedia.org/wiki/File:Container_the_board_game.webp) | Gary James (@garyjames) | CC BY 3.0 |
| [post-copenhagen-torvehallerne](https://commons.wikimedia.org/wiki/File:Torvehallerne_2011-09-09.jpg) | Knud Winckelmann | CC BY-SA 3.0 |
| [post-paris-fournil-didot](https://commons.wikimedia.org/wiki/File:Croissants_au_beurre_(18953292873).jpg) | Herry Wibisono (herryway) | CC0 |
| [post-paris-aligre](https://commons.wikimedia.org/wiki/File:P1010871_Paris_XII_Place_Aligre_March%C3%A9_Beauvau_reductwk.JPG) | Mbzt | CC BY 3.0 |
| [post-berlin-claerchens](https://commons.wikimedia.org/wiki/File:Berlin-Spandau-Ballhaus-Tiefwerder.jpg) | Bildarbeiter | CC BY-SA 4.0 |
| [post-berlin-atrane](https://commons.wikimedia.org/wiki/File:Elegance-cafe-jazz-club-roma-2025.jpg) | Daria.ven | CC BY-SA 4.0 |
| [post-berlin-mauerpark](https://commons.wikimedia.org/wiki/File:140810_Berlin_Mauerpark.jpg) | Ansgar Koreng | CC BY-SA 3.0 de |
| [post-lisbon-tasca-chico](https://commons.wikimedia.org/wiki/File:Alfama,_september_2025_05.jpg) | Lidija Antonovic | CC BY-SA 4.0 |
| [post-lisbon-ler-devagar](https://commons.wikimedia.org/wiki/File:Na_Livraria_Bertrand,_Lisboa.jpg) | Joehawkins | CC BY-SA 4.0 |
| [post-newyork-bagels](https://commons.wikimedia.org/wiki/File:Shug%27s_Bagels,_Maple_Street,_New_Orleans_28_September_2025_-_Poppy_Seed_Bagel.png) | Infrogmation | CC BY-SA 4.0 |
| [post-newyork-katz](https://commons.wikimedia.org/wiki/File:Carnegie_pastrami_sandwich.jpg) | star5112 | CC BY-SA 2.0 |
| [post-newyork-diversity-plaza](https://commons.wikimedia.org/wiki/File:Jackson_Heights_NY_82nd_Street.jpg) | Marcuswoollen | CC BY 3.0 |
| [post-tokyo-farmers-market](https://commons.wikimedia.org/wiki/File:Farmers_Market_at_UNU_(41906833062).jpg) | Ajay Suresh from New York, NY, USA | CC BY 2.0 |
| [post-tokyo-mikado](https://commons.wikimedia.org/wiki/File:Nostalgia_Arcade_UFO_Op.3_Austin_TX.jpg) | Reconrabbit | CC0 |
| [post-tokyo-parasites](https://commons.wikimedia.org/wiki/File:Exhibits_at_Meguro_Parasitological_Museum_4.jpg) | Syced | CC0 |
| [post-bangkok-lido](https://commons.wikimedia.org/wiki/File:Siam_Sqaure_23-2-2008_P2.JPG) | Sry85 | CC BY 3.0 |
| [post-bangkok-phanfa](https://commons.wikimedia.org/wiki/File:Bangkok_river_boat_taxi,_Khlong_Saen_Saep,_Bangkok,_Thailand.jpg) | Vyacheslav Argenberg | CC BY 4.0 |
| [post-mumbai-marinedrive](https://commons.wikimedia.org/wiki/File:Marine_Lines_Mumbai_2021.jpg) | Dr Vikramjit Kakati | CC BY-SA 4.0 |
| [post-mumbai-jehangir](https://commons.wikimedia.org/wiki/File:Jehangir_Art_Gallery,_art_and_sculptures_in_Mumbai_02.jpg) | Pinakpani | CC BY-SA 4.0 |

## Maps

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL 1.0. Tiles from `tile.openstreetmap.org`, under its [usage policy](https://operations.osmfoundation.org/policies/tiles/). The credit is on every map. *Open in Google Maps* is a plain link: no Google code or key is in the app.

## Places

The feed names real places and businesses, with no affiliation and no endorsement. Each entry in `shared/feed/` links the page it was checked on. The café in the *Sponsored* post is invented.

## Libraries in the app

Licences as declared in each package's `package.json`.

| Package | Version | Licence |
|---|---|---|
| @fontsource-variable/figtree | 5.3.1 | OFL-1.1 |
| @fontsource-variable/gabarito | 5.3.1 | OFL-1.1 |
| convex | 1.52.0 | Apache-2.0 |
| jsqr | 1.4.0 | Apache-2.0 |
| leaflet | 1.9.4 | BSD-2-Clause |
| lucide-react | 1.96.0 | ISC |
| motion | 15.0.3 | MIT |
| qrcode | 1.5.4 | MIT |
| react | 19.3.1 | MIT |
| react-dom | 19.3.1 | MIT |
| react-router | 8.5.5 | MIT |

## Tools used to build and test

| Package | Version | Licence |
|---|---|---|
| @edge-runtime/vm | 5.0.0 | MIT |
| @playwright/test | 1.66.1 | Apache-2.0 |
| @types/leaflet | 1.9.23 | MIT |
| @types/node | 22.20.8 | MIT |
| @types/qrcode | 1.5.6 | MIT |
| @types/react | 19.3.4 | MIT |
| @types/react-dom | 19.3.0 | MIT |
| @vitejs/plugin-react | 6.4.0 | MIT |
| convex-test | 0.0.76 | Apache-2.0 |
| oxlint | 1.99.0 | MIT |
| sharp | 0.35.6 | Apache-2.0 |
| typescript | 7.1.2 | Apache-2.0 |
| vite | 8.4.6 | MIT |
| vitest | 5.1.2 | MIT |

## Fonts

[Gabarito](https://github.com/naipefoundry/gabarito) for titles and [Figtree](https://github.com/erikdkennedy/figtree) for text, SIL Open Font License 1.1, served from the app through `@fontsource-variable`.

## Icons

[Lucide](https://lucide.dev), through `lucide-react` (ISC).

## Housing

- **Real listings and their photos** belong to [milanolocare](https://www.milanolocare.it) and [Milan Housing](https://milanhousing.it). The app shows the photos from their sites, with credit and a link, and keeps no copy.
- **Neighbourhood outlines** in `convex/model/housing/milanAreas.ts`: © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), through Overture Maps 2026-12-16.0. That file is a derived database under the same licence.

## Services

| Service | Used for |
|---|---|
| Convex | Database, server functions and file storage |
| Cloudflare Pages | Hosting of the website (to be set up) |
