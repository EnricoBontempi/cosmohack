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
| `public/plans/*.webp` | One picture per plan of the catalogue, 100. 95 are stock photos (listed below, some show a similar place), the others are still placeholders | Drawings by `scripts/make-placeholders.mjs`, to be replaced by AI pictures from the prompts in `docs/IMAGES.json` |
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

### Stock photos (missions, feed and plans)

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
| [plan-milan-idroscalo-kayaks](https://commons.wikimedia.org/wiki/File:Idroscalo_di_sera_meglio.jpg) | Marcuscalabresus | CC BY-SA 3.0 |
| [plan-milan-sarpi-dumplings](https://commons.wikimedia.org/wiki/File:Via_paolo_sarpi_-_chinatown_Milano_-_02.JPG) | Stefano Stabile | CC BY-SA 3.0 |
| [plan-milan-martesana-ride](https://commons.wikimedia.org/wiki/File:Naviglio_Martesana_a_Cernusco_sul_Naviglio.jpg) | Marcuscalabresus | CC BY-SA 4.0 |
| [plan-milan-prada-bar-luce](https://commons.wikimedia.org/wiki/File:Milano_-_Fondazione_Prada_-_Esterno.jpg) | Ana.milano.foto | CC BY-SA 4.0 |
| [plan-milan-san-siro](https://commons.wikimedia.org/wiki/File:The_San_Siro_stadium_during_a_Inter_match_in_2019.jpg) | Vincenzo.togni | CC BY-SA 4.0 |
| [plan-madrid-tortilla-contest](https://commons.wikimedia.org/wiki/File:Tortilla_de_Patatas_(Corte_transversal).jpg) | Tamorlan | CC BY-SA 3.0 |
| [plan-madrid-toledo-day](https://commons.wikimedia.org/wiki/File:Toledo_Skyline_Panorama,_Spain_-_Dec_2006.jpg) | Diliff | CC BY 2.5 |
| [plan-madrid-malasana-songs](https://commons.wikimedia.org/wiki/File:Plaza_del_Dos_de_Mayo,_Madrid.jpg) | Nicolas Vigier from Paris, France | CC0 |
| [plan-madrid-rio-skate](https://commons.wikimedia.org/wiki/File:Madrid_in_May_2017_64.jpg) | Nicolas Vigier | CC0 |
| [plan-madrid-vallehermoso-tasting](https://commons.wikimedia.org/wiki/File:Mercado_de_Vallehermoso_(interior).jpg) | Triplecaña | CC BY-SA 4.0 |
| [plan-madrid-reina-sofia-sketch](https://commons.wikimedia.org/wiki/File:Fountain_in_the_courtyard_of_the_Museo_Nacional_Centro_de_Arte_Reina_Sof%C3%ADa.jpg) | Joseolgon | CC BY 4.0 |
| [plan-madrid-circulo-rooftop](https://commons.wikimedia.org/wiki/File:Azotea_del_Circulo_de_Bellas_Artes,_Madrid.jpg) | Nicolas Vigier | CC0 |
| [plan-copenhagen-kodbyen-dinner](https://commons.wikimedia.org/wiki/File:Copenhagen,_K%C3%B8dbyen_by_night,_September_2022.jpg) | Terragio67 | CC BY-SA 4.0 |
| [plan-copenhagen-copenhill-ski](https://commons.wikimedia.org/wiki/File:Amager_Bakke.jpg) | Orf3us | CC BY-SA 4.0 |
| [plan-copenhagen-louisiana-day](https://commons.wikimedia.org/wiki/File:Louisiana_Museum_Of_Modern_Art_Humleb%C3%A6k_(250195543).jpeg) | Hanlu Cao | CC BY-SA 3.0 |
| [plan-copenhagen-dragor-ride](https://commons.wikimedia.org/wiki/File:Beghus_Drag%C3%B8r_Harbour.jpg) | NAPkjersti - Kj. Lie | CC BY-SA 3.0 |
| [plan-copenhagen-vega-gig](https://commons.wikimedia.org/wiki/File:Beach-Please-2022-crowd-stage-lights-night-performance.jpg) | PinkBeachPlanet | CC BY-SA 4.0 |
| [plan-paris-seine-salsa](https://commons.wikimedia.org/wiki/File:Paris_5e_Jardin_Tino_Rossi_001.JPG) | Moonik | CC BY-SA 3.0 |
| [plan-paris-fontainebleau-boulders](https://commons.wikimedia.org/wiki/File:Fontainebleau_Boulders_-001.jpg) | Amada44 | Public domain |
| [plan-paris-catacombs](https://commons.wikimedia.org/wiki/File:Catacumbas,_Par%C3%ADs,_Francia,_2022-11-01,_DD_117-119_HDR.jpg) | Diego Delso | CC BY-SA 4.0 |
| [plan-paris-bouillon-dinner](https://commons.wikimedia.org/wiki/File:Bouillon_Chartier_-2.JPG) | MOSSOT | CC BY 3.0 |
| [plan-paris-atelier-lumieres](https://commons.wikimedia.org/wiki/File:Atelier_des_Lumi%C3%A8res_Klimt.jpg) | Caroline Léna Becker | CC BY 3.0 |
| [plan-paris-marais-hunt](https://commons.wikimedia.org/wiki/File:Place_des_Vosges,_Paris,_porte_du_n%C2%B0_13.JPG) | Coyau | CC BY-SA 3.0 |
| [plan-paris-ourcq-ride](https://commons.wikimedia.org/wiki/File:Bassin_de_la_Villette,_Paris_04.jpg) | HJ Mitchell | CC BY 4.0 |
| [plan-paris-night-boat](https://commons.wikimedia.org/wiki/File:Paris_75006_Quai_des_Grands-Augustins_20161109_Bateaux_Mouches_at_night.jpg) | Willem van Valkenburg from Delft, Netherlands | CC BY 2.0 |
| [plan-berlin-fairytale-potluck](https://commons.wikimedia.org/wiki/File:Maerchenbrunnen_Berlin_Friedrichshain_Froschgruppe.jpg) | Manfred Brückels | CC BY-SA 3.0 |
| [plan-berlin-schlachtensee](https://commons.wikimedia.org/wiki/File:Schlachtensee_Bootsverleih.jpg) | Fridolin freudenfett | CC BY-SA 4.0 |
| [plan-berlin-tresor-first](https://commons.wikimedia.org/wiki/File:Tresor_-_Berlin.jpg) | No machine-readable author provided. MichaelBrossmann assume | Public domain |
| [plan-berlin-boulder-evening](https://commons.wikimedia.org/wiki/File:Severnaya_Stena_Bouldering_Gym_SpB.jpg) | Bondarev.gal | CC BY 4.0 |
| [plan-berlin-potsdam-day](https://commons.wikimedia.org/wiki/File:20220810_Schloss_Sanssouci_10.jpg) | Flocci Nivis | CC BY 4.0 |
| [plan-berlin-dong-xuan-feast](https://commons.wikimedia.org/wiki/File:Lichtenberg_Herzbergstra%C3%9Fe_Dong_Xuan_Center-010.jpg) | Fridolin freudenfett (Peter Kuley) | CC BY-SA 3.0 |
| [plan-berlin-east-side-photos](https://commons.wikimedia.org/wiki/File:Berlin_Wall_near_East_Side_Gallery.JPG) | Pudelek (Marcin Szala) | CC BY-SA 3.0 |
| [plan-berlin-philharmonie](https://commons.wikimedia.org/wiki/File:Berlin_-_Philharmonie_Kulturforum_Nacht.jpg) | Pedelecs | CC BY-SA 3.0 |
| [plan-berlin-ping-pong](https://commons.wikimedia.org/wiki/File:Pitch_in_Berlin_on_2026-05-11.jpg) | Shisma | CC0 |
| [plan-lisbon-caparica-volley](https://commons.wikimedia.org/wiki/File:Caparica_December_2012-4.jpg) | Alvesgaspar | CC BY-SA 3.0 |
| [plan-lisbon-sintra-day](https://commons.wikimedia.org/wiki/File:Pena_Palace_in_the_mist.jpg) | Alina Chan | CC BY-SA 4.0 |
| [plan-lisbon-tile-safari](https://commons.wikimedia.org/wiki/File:Azulejos_in_Alfama_(50662580547).jpg) | Sonse | CC BY 2.0 |
| [plan-lisbon-tagus-sail](https://commons.wikimedia.org/wiki/File:Sailing_in_Tagus.JPG) | Prazeres | CC BY-SA 3.0 |
| [plan-newyork-central-park-picnic](https://commons.wikimedia.org/wiki/File:Sheep_Meadow_Central_Park_(41250p).jpg) | Rhododendrites | CC BY-SA 4.0 |
| [plan-newyork-coney-island](https://commons.wikimedia.org/wiki/File:Coney_Island_Cyclone_New_York_September_2016_003.jpg) | King of Hearts | CC BY-SA 4.0 |
| [plan-newyork-bridge-pizza](https://commons.wikimedia.org/wiki/File:View_of_Manhattan_from_Brooklyn_Bridge_Park,_New_York_City,_20231005_0912_2144.jpg) | Jakub Hałun | CC BY 4.0 |
| [plan-newyork-governors-bikes](https://commons.wikimedia.org/wiki/File:Bicyclists_enjoy_a_beautiful_day_at_Governors_Island,_riding_past_Castle_Williams_(cf3f2d81-1dd8-b71b-0ba0-44cdcab2f8de).jpg) | NPS | Public domain |
| [plan-newyork-smalls-jazz](https://commons.wikimedia.org/wiki/File:Smalls_Jazz_Club_(55380817821).jpg) | ajay_suresh | CC BY 4.0 |
| [plan-newyork-ktown-karaoke](https://commons.wikimedia.org/wiki/File:Karaoke_in_Nha_Trang.jpg) | Christophe95 | CC BY-SA 4.0 |
| [plan-newyork-bushwick-murals](https://commons.wikimedia.org/wiki/File:Mural_McKibbinSt_2021_Sure_We_Can.jpg) | Wil Fyfordy | CC BY-SA 4.0 |
| [plan-newyork-bear-mountain](https://commons.wikimedia.org/wiki/File:View_of_Bear_Mountain_from_Bear_Mountain_Bridge_Road.jpg) | Karl Thomas Moore | CC BY-SA 4.0 |
| [plan-tokyo-teamlab-planets](https://commons.wikimedia.org/wiki/File:Photos_at_teamlab_planets_tokyo.jpg) | Sasa0403 | CC BY-SA 4.0 |
| [plan-tokyo-takao-hike](https://commons.wikimedia.org/wiki/File:Mount_Takao_-_Trail_1_(9406583901).jpg) | Rob Young from United Kingdom | CC BY 2.0 |
| [plan-tokyo-monja-night](https://commons.wikimedia.org/wiki/File:Monjayaki_on_Flower_Road,_Koiwa.jpg) | SphericalKat | CC BY 4.0 |
| [plan-tokyo-omoide-yakitori](https://commons.wikimedia.org/wiki/File:Entrance_to_Omoide_Yokocho.jpg) | Grendelkhan | CC BY-SA 4.0 |
| [plan-tokyo-yoyogi-picnic](https://commons.wikimedia.org/wiki/File:Picnic_@_Hanami_@_Yoyogi_Park_(13607045753).jpg) | Guilhem Vellut from Annecy, France | CC BY 2.0 |
| [plan-tokyo-sumo-day](https://commons.wikimedia.org/wiki/File:Ryogoku_Great_Sumo_Hall.jpg) | Steve Cadman | CC BY-SA 2.0 |
| [plan-tokyo-nakano-hunt](https://commons.wikimedia.org/wiki/File:Nakano_broadway_entrance.JPG) | User:Kentin | CC BY-SA 3.0 |
| [plan-tokyo-swan-race](https://commons.wikimedia.org/wiki/File:Swan_Boat_(10507765895).jpg) | Yoshikazu TAKADA from Tokyo, Japan | CC BY 2.0 |
| [plan-tokyo-fake-food](https://commons.wikimedia.org/wiki/File:Plastic_food_samples_by_shelms_in_Yokohama_Chinatown.jpg) | shelms from Chinese restaurant in Yokohama Chinatown in Yama | CC BY-SA 2.0 |
| [plan-bangkok-ayutthaya-day](https://commons.wikimedia.org/wiki/File:Templo_Mahathat,_Ayutthaya,_Tailandia,_2013-08-23,_DD_06.jpg) | Diego Delso | CC BY-SA 3.0 |
| [plan-bangkok-bang-kachao-ride](https://commons.wikimedia.org/wiki/File:%E0%B8%9B%E0%B8%B1%E0%B9%88%E0%B8%99%E0%B8%88%E0%B8%B1%E0%B8%81%E0%B8%A3%E0%B8%A2%E0%B8%B2%E0%B8%99%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%81%E0%B8%B0%E0%B9%80%E0%B8%88%E0%B9%89%E0%B8%B2_%E0%B8%AA%E0%B8%A1%E0%B8%B8%E0%B8%97%E0%B8%A3%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3.jpg) | Naludon77 | CC BY-SA 4.0 |
| [plan-bangkok-wat-arun-dusk](https://commons.wikimedia.org/wiki/File:The_sculptures_of_two_mythical_giant_demons,_Thotsakan_and_Sahatsadecha,_guarding_the_eastern_gate_of_the_main_chapel_of_Wat_Arun,_Bangkok.jpg) | BerryJ | CC BY-SA 4.0 |
| [plan-bangkok-talat-phlu-crawl](https://commons.wikimedia.org/wiki/File:Talat_Phlu_Railway_Station.jpg) | Thanapas.som | CC BY-SA 4.0 |
| [plan-bangkok-song-wat-art](https://commons.wikimedia.org/wiki/File:%E0%B8%95%E0%B8%B6%E0%B8%81%E0%B9%81%E0%B8%82%E0%B8%81%E0%B8%96%E0%B8%99%E0%B8%99%E0%B8%97%E0%B8%A3%E0%B8%87%E0%B8%A7%E0%B8%B2%E0%B8%94_2.jpg) | Dharmadana | CC BY-SA 4.0 |
| [plan-bangkok-benjakitti-skywalk](https://commons.wikimedia.org/wiki/File:Benjakitti_Forest_Park_(I).jpg) | This Photo was taken by Supanut Arunoprayote. Feel free to u | CC BY 4.0 |
| [plan-bangkok-saxophone-live](https://commons.wikimedia.org/wiki/File:DZ3_1284_Live_band_performing_on_stage_at_Ban_Noen_Pub_and_Restaurant_in_Rayong_Thailand_with_vibrant_neon_lighting_and_an_energetic_crowd_enjoying_the_show.jpg) | PattayaPatrol | CC BY-SA 4.0 |
| [plan-bangkok-ice-skating](https://commons.wikimedia.org/wiki/File:Light_and_skaters_on_ice_rink_Aarhus_03.jpg) | Ciara Ní Riain | CC BY-SA 4.0 |
| [plan-mumbai-elephanta-day](https://commons.wikimedia.org/wiki/File:Elephanta_Caves_in_Mumbai.jpg) | Ranadheerreddy51 | CC BY-SA 4.0 |
| [plan-mumbai-juhu-frisbee](https://commons.wikimedia.org/wiki/File:Juhu_beach_2019.jpg) | Shishirdasika | CC BY-SA 4.0 |
| [plan-mumbai-kebab-crawl](https://commons.wikimedia.org/wiki/File:Indian_Chicken_Seekh_Kebab.jpg) | Ishitadsa | CC BY-SA 4.0 |
| [plan-mumbai-kanheri-hike](https://commons.wikimedia.org/wiki/File:Kanheri_Budhist_Caves_Mumbai_by_Dr_Raju_Kasambe_DSCF0028_(1).jpg) | Dr. Raju Kasambe | CC BY-SA 4.0 |
| [plan-mumbai-regal-film](https://commons.wikimedia.org/wiki/File:Regal_Cinema,_Mumbai_(70592).jpg) | DesiBoy101 | CC BY 4.0 |
| [plan-mumbai-bandra-murals](https://commons.wikimedia.org/wiki/File:Entrance_to_Bandra_Fort.jpg) | AlishaAWM | CC BY-SA 4.0 |
| [plan-mumbai-swati-lunch](https://commons.wikimedia.org/wiki/File:Gujarati_Thali_-_Ahmedabad.jpg) | Nittu Gogoi | CC BY-SA 4.0 |
| [plan-mumbai-carter-road-dance](https://commons.wikimedia.org/wiki/File:Carter_Road_promenade,_Bandra,_Mumbai.tif) | Wander-earth | CC BY-SA 4.0 |
| [plan-mumbai-sewri-flamingos](https://commons.wikimedia.org/wiki/File:Sewri_Flamingo_Point_,_Bombay,_India_01.JPG) | Harvinder Chandigarh | CC BY-SA 4.0 |
| [plan-milan-castle-picnic](https://commons.wikimedia.org/wiki/File:Sempione_Park_Spring_2018_(255819397).jpeg) | Fatjon Aliraj | CC0 |
| [plan-milan-duomo-terraces](https://commons.wikimedia.org/wiki/File:Duomo_di_Milano_(Milan_Cathedral)_Rooftop.jpg) | Sarah Samoraj | CC BY 4.0 |
| [plan-milan-lake-como](https://commons.wikimedia.org/wiki/File:Varenna,_Lake_Como_1.jpg) | Ray in Manila | CC BY 2.0 |
| [plan-madrid-matadero-film](https://commons.wikimedia.org/wiki/File:Matadero_Madrid_2021-01-11_-_50999130343.jpg) | Nicolas Vigier | CC0 |
| [plan-madrid-pedriza-hike](https://commons.wikimedia.org/wiki/File:Granitformationen,_La_Pedriza_bei_Manzanares_el_Real,_Spanien_IV.jpg) | GerritR | CC BY-SA 4.0 |
| [plan-copenhagen-picnic-boat](https://commons.wikimedia.org/wiki/File:GoBoat_boats_at_Islands_Brygge,_Copenhagen_Harbour.jpg) | Kristoffer Trolle | CC BY 4.0 |
| [plan-copenhagen-hot-tubs](https://commons.wikimedia.org/wiki/File:Open_air_zwimming_dok.jpg) | Smiley.toerist | CC BY-SA 3.0 |
| [plan-copenhagen-superkilen-photos](https://commons.wikimedia.org/wiki/File:Superkilen_hill-top_view.jpg) | Emily | CC BY 2.0 |
| [plan-copenhagen-tivoli-rides](https://commons.wikimedia.org/wiki/File:Fountain_in_Tivoli_Gardens,_Copenhagen,_20220618_1307_7156.jpg) | Jakub Hałun | CC BY-SA 4.0 |
| [plan-copenhagen-bun-ranking](https://commons.wikimedia.org/wiki/File:Bakery_products_on_the_counter_of_Jacob%27s_Bakery_%2B_Cafe_2024-04-15.jpg) | Andy Li | CC0 |
| [plan-paris-cheese-picnic](https://commons.wikimedia.org/wiki/File:Cheese_platter,_french_style_(42231088730).jpg) | Ella Olsson from Stockholm, Sweden | CC BY 2.0 |
| [plan-berlin-teufelsberg](https://commons.wikimedia.org/wiki/File:NSA-Station_Teufelsberg_(2009).jpg) | Jochen Teufel | CC BY-SA 3.0 |
| [plan-lisbon-market-table](https://commons.wikimedia.org/wiki/File:Mercado_da_Ribeira,_Time_Out_Market,_Lisbon.jpg) | Sonse | CC BY 2.0 |
| [plan-lisbon-maat-riverside](https://commons.wikimedia.org/wiki/File:Maat_Museum_%26_%2225_April%22_bridge,_Lisbon.jpg) | Stavros Argyropoulos | CC BY-SA 4.0 |
| [plan-lisbon-estrela-picnic](https://commons.wikimedia.org/wiki/File:Jardim_da_Estrela_-_Lissabon.JPG) | Stefan Didam - Schmallenberg | CC BY-SA 3.0 |
| [plan-tokyo-shibuya-karaoke](https://commons.wikimedia.org/wiki/File:Room_601,_Karaoke_Kan,_Tokyo.jpg) | The Ingle Group | CC BY-SA 3.0 |
| [plan-bangkok-garland-making](https://commons.wikimedia.org/wiki/File:Bangkok,_Thailand,_March_2023_-_Jasmine_phuang_malai_(flower_garland).jpg) | Sharon Hahn Darlin | CC BY 2.0 |
| [plan-paris-montmartre-sketch](https://commons.wikimedia.org/wiki/File:Basilique_du_Sacr%C3%A9-C%C5%93ur_de_Montmartre_-_Paris_-_GT-01_-_2024.jpg) | Terragio67 | CC BY-SA 4.0 |
| [plan-lisbon-oceanario](https://commons.wikimedia.org/wiki/File:Lisbon_Oceanarium_-_Fish_(52910522118).jpg) | Anthony Brass | Public domain |
| [plan-newyork-met-favourites](https://commons.wikimedia.org/wiki/File:The_Temple_of_Dendur_MET_DP240337.jpg) | unknown | CC0 |
| [plan-milan-bellezza-dance](https://commons.wikimedia.org/wiki/File:The_city%27s_Dancing_Assembly_held_weekly_balls_in_the_second_floor_ballroom._(6e689bb7-5c46-4cf0-840b-f149f3d3ebcb).jpg) | NPS photo | Public domain |
| [plan-madrid-flamenco-night](https://commons.wikimedia.org/wiki/File:Flamenco_guitar_player.jpg) | Rich Anderson from Denton, United States | CC BY-SA 2.0 |
| [plan-lisbon-kizomba-night](https://commons.wikimedia.org/wiki/File:Morjim,_Goa,_Dance_party_on_the_beach.jpg) | Vyacheslav Argenberg | CC BY 4.0 |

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
