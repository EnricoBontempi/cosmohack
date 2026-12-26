/** Real photos of the place, from Wikimedia Commons, keyed by post. Every other post has an illustration. */
export type Credit = { author: string; license: string; url: string };

export const PHOTO_CREDITS: Record<string, Credit> = {
  "bangkok-lumphini": { author: "Diego Delso", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Parque_Lumphini,_Bangkok,_Tailandia,_2013-08-22,_DD_01.jpg" },
  "bangkok-onlokyun": { author: "Chainwit.", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:%E0%B8%AD%E0%B8%AD%E0%B8%99_%E0%B8%A5%E0%B9%8A%E0%B8%AD%E0%B8%81_%E0%B8%AB%E0%B8%A2%E0%B8%B8%E0%B9%88%E0%B8%99_ON_LOK_YUN_-_front_facade_(Cropped).jpg" },
  "berlin-drachenberg": { author: "Chrischerf", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Drachenberg-Kuppe_Berlin_2011.jpg" },
  "berlin-maybachufer": { author: "Reinhold Möller Ermell", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Berlin_Wochenmarkt_Maybachufer-20241206-RM-151828.jpg" },
  "berlin-mustafas": { author: "JoachimKohler-HB", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Warteschlange_an_Mustafa%27s_Gem%C3%BCse_Kebap_(Berlin,_2018).jpg" },
  "copenhagen-thorvaldsens": { author: "Leif Jørgensen", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Thorvaldsens_Museum_back_01.jpg" },
  "lisbon-afonso": { author: "Sonse", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Delicious_Bifana_Sandwich,_As_Bifana_do_Afonso_(49652989992).jpg" },
  "madrid-sanfernando": { author: "Luis García (Zaqarbal)", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Mercado_de_San_Fernando_(Madrid)_02.jpg" },
  "milan-luini": { author: "Rodrigo Pereira da S…", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Panzerotti_Luini_Milano,_Italy_-_Shop_sign.jpg" },
  "milan-monumentale": { author: "Pierre André Leclercq", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Cimitero_Monumentale_(Milan)_-_Tomba_Campari_(1).jpg" },
  "mumbai-oval": { author: "Jean-Pierre Dalbéra from Paris, France", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Oval_Maidan,_Mumbai_(16845311116).jpg" },
  "newyork-sunset-park": { author: "Rhododendrites", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Sunset_Park_(16471p).jpg" },
  "newyork-ucb": { author: "Nightscream", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:11.4.10UprightCitizensBrigadeTheatreByLuigiNovi1.jpg" },
  "paris-ceinture": { author: "Myrabella", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Paris_15e_Petite_Ceinture_promenade.jpg" },
  "tokyo-fuunji": { author: "Guilhem Vellut from Annecy, France", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Chicken_Gyokai_Tsukemen_@_Fuunji_@_Shinjuku_(11324125335).jpg" },
  "tokyo-metropolitan-view": { author: "Daderot", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Tokyo_Metropolitan_Government_Building_No.1_-_Shinjuku,_Tokyo_-_DSC05442.jpg" },
  "tokyo-minowabashi": { author: "Aimaimyi", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Minowabashi_Station_-01.jpg" },
  "tokyo-suehirotei": { author: "江戸村のとくぞう", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Shinjuku_Suehirotei-1.jpg" },
};
