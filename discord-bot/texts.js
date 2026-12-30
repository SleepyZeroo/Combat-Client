// Alle Texte des Bots. Einfach zwischen den Anführungszeichen ändern, speichern und den Bot neu starten.
// {user} = erwähnt die Person, {name} = Name, {server} = Servername, {count} = wievieltes Mitglied
module.exports = {
  color: 0x7C5CFF,

  welcome: {
    title: 'Welcome to {server}!',
    text: 'Hey {user}, great to have you here.\nYou are member number **{count}**.',
  },

  panel: {
    title: 'Tickets',
    text: 'Need something? Open a ticket and only you and our team can see it.\n\n**Buy Client** – get the gravity client\n**Support** – questions or problems',
  },

  // Die Kauf-Infos (/setup purchase). Jeder Block hat eine Überschrift und einen Text.
  purchase: {
    title: 'Purchase the gravity client',
    text: 'Everything you need to know to get the client.',
    blocks: [
      ['🛒  How to buy', '**1.** Press the **Buy Client** button below to open a ticket\n**2.** Tell us your Minecraft name and how you want to pay\n**3.** Our team answers in your ticket and gives you the client'],
      ['💶  Payment option 1', '**€10 Amazon gift card**\nIt has to be a **German** one (amazon.de).'],
      ['💰  Payment option 2', '**1.5B on Donut SMP**\nIf you do not have a German gift card or prefer to pay another way.'],
      ['⚠️  Please note', 'Payment only happens inside your ticket. Never send a gift card code in a public channel or by direct message.'],
    ],
    footer: 'Questions first? Open a support ticket.',
  },

  // Infos über den Client (/setup info). Jeder Eintrag wird eine eigene Nachricht, höchstens 4096 Zeichen Text.
  info: [
    {
      title: 'Infos about the client',
      text: [
        '**What is the gravity client?**',
        'The gravity client is a Fabric client for **Minecraft 1.21.11**. It is built for PvP, with a clear focus on **mace and elytra fights**.',
        '',
        '**What does it do for you?**',
        '• It takes care of the hard combos: elytra dives, stun slams, breach swaps and spear lunges',
        '• It keeps you alive with automatic totems, food and no knockback',
        '• It shows you what you would normally miss: players behind walls, their gear and health, and where your pearl will land',
        '• It lets you train in singleplayer against a practice bot',
        '',
        '**How do you use it?**',
        'Press **Right Shift** in the game to open the menu. There you switch every module on or off, change its settings and choose your keys. The client updates itself.',
        '',
        '**82 modules in 6 categories.** Here is every single one.',
      ].join('\n'),
    },
    { title: '⚔️  Combat', modules: [
      ['Elytra Macebot', 'Fights completely on its own. It flies up with a rocket, puts on the chestplate, turns around, dives down with the elytra and smashes the enemy with your mace. The wind burst throws it up again and it goes on, one enemy after the other, until nobody is left. It can also break shields, refill your totems and pearl itself out of cobwebs.'],
      ['Stun Slam', 'Fall on an enemy and hit him with your axe. The mace smash follows by itself and then the axe is back in your hand, so a shield does not save him.'],
      ['Breach Swap', 'Every sword hit also uses the Breach enchantment of your mace. You keep the speed of the sword, but the hit goes through armor and does a lot more damage against diamond and netherite.'],
      ['Spear Swap', 'One key: swaps to your spear, lunges forward and swaps back to your item.'],
      ['Pearl Catch', 'One key: looks straight up, throws a pearl and a wind charge after it and takes you high into the air. Then it looks ahead again.'],
      ['Sword PvP Bot', 'Fights the nearest enemy with your sword. It aims, strafes, breaks shields with your axe, eats golden apples and uses Breach Swap for its crits. Crits can be off, mixed or always.'],
      ['Hitbox Expansion', 'Makes enemy hitboxes 2 to 5 times wider, so near misses count as hits.'],
      ['Auto Totem', 'Puts a new totem in your offhand the moment it is empty.'],
      ['Anti Knockback', 'Hits still hurt, but they do not push you away anymore. Your own wind charges and lunges still work.'],
      ['Aim Assist', 'Gently moves your crosshair onto the nearest enemy.'],
      ['Triggerbot', 'Hits whoever is under your crosshair as soon as your swing is charged.'],
      ['Auto Clicker', 'Keeps clicking while you hold the mouse button, with the speed you choose.'],
      ['Shield Breaker', 'Hit a raised shield and it swaps to your axe, breaks the shield and swaps back.'],
      ['Key Throw', 'Throws a pearl, wind charge or splash potion with one key and switches back to your item.'],
      ['Hover Totem', 'Move your mouse over a totem in the inventory and it goes straight to your offhand.'],
    ] },
    { title: '🏃  Movement', modules: [
      ['Fast Bridge', 'Places blocks under you while you walk, and builds a tower while you hold space.'],
      ['Bridge Assist', 'Sneaks at block edges for you while you hold blocks, so you do not fall off.'],
      ['Trident Boost', 'Riptide throws you further and even works on dry land.'],
      ['Elytra Swap', 'One key switches between chestplate and elytra.'],
      ['No Cobweb', 'Walk, sprint and jump through cobwebs as if they were air.'],
    ] },
    { title: '👁️  Render', modules: [
      ['ESP', 'Boxes around players and mobs, also through walls, so nobody surprises you.'],
      ['Glow ESP', 'A glowing outline around players, mobs or items, visible through walls.'],
      ['Nametags', 'Clear name plates with health, ping, distance and gear, so you know who you are up against.'],
      ['Arrow & Pearl Tracer', 'Draws the way your pearl or arrow will fly, with a circle where it will land.'],
      ['Custom Crosshair', 'Your own crosshair. You choose length, gap, thickness and color.'],
      ['No Render', 'Hides what blocks your view: fire, hurt shake, totem animation, explosions, pumpkin and water.'],
      ['Smooth UI', 'Smooth text and glass buttons in all of Minecraft\'s own menus, the chat and name tags.'],
      ['Zoom', 'Hold the key to zoom in.'],
      ['Epic Intro', 'The gravity client trailer when the game starts, instead of the red loading screen.'],
      ['Skin Menu', 'Another look for the client menu, with your skin next to it.'],
    ] },
    { title: '🧰  Utility', modules: [
      ['FastXP', 'Throws experience bottles as fast as possible while you hold right-click, to mend your gear quickly.'],
      ['Auto Eat', 'Eats from your hotbar when your hunger or health gets low.'],
      ['Fast Use', 'Places blocks and uses items without the pause between clicks.'],
      ['TNT Timer', 'Shows the seconds until lit TNT explodes, right above it.'],
      ['Practice Bot', 'A player to train on, with endless totems, armor and a shield if you like. Singleplayer only.'],
    ] },
    { title: '🧩  Mods', modules: [
      ['Armor HUD', 'Your armor and its durability on the screen, with a warning before it breaks.'],
      ['Apple Skin', 'Shows your saturation and how much hunger and health the food in your hand gives you.'],
      ['Combat Hitboxes', 'Shows hitboxes and changes their color as soon as you can hit.'],
      ['Status Effect Timer', 'Time left and level right on your effect icons.'],
      ['Mace Info', 'Your fall height and smash damage under the crosshair while you have a mace.'],
      ['Ghost Kill Effect', 'Whoever you kill leaves a ghost that floats up and fades away.'],
      ['Keystrokes', 'Shows the keys and mouse buttons you are pressing.'],
      ['FPS Display', 'Your frames per second.'],
      ['Ping Display', 'Your ping to the server, colored by how good it is.'],
      ['Reach Display', 'From how many blocks away your last hit landed.'],
      ['Coordinates', 'Where you are, where you look and the matching place in the Nether.'],
      ['Item Counter', 'Counts your totems, golden apples, pearls, rockets and more.'],
      ['Cooldown HUD', 'How long until pearls, wind charges and your shield work again.'],
      ['Totem Pop Counter', 'How many totems every player around you has used up.'],
      ['Shield Status', 'If your shield and the enemy shield is ready, up or broken.'],
      ['Crosshair Indicator', 'Marks your crosshair when a hit would land.'],
      ['Low Health Warning', 'The edges of the screen pulse red when you are low.'],
      ['Hotbar Lock', 'No more throwing away your sword by accident.'],
      ['Fullbright', 'Bright caves and nights without torches.'],
      ['No Fog', 'Clear view in the Nether, under water and in lava.'],
      ['Freelook', 'Hold the key and look around while you keep running straight ahead.'],
      ['Small Totem and Shield', 'They take up less of your view.'],
      ['Hit Color', 'Whoever is hit lights up in your color instead of red.'],
      ['Block Outline', 'Your own frame around the block you look at.'],
      ['Hit Sound', 'A sound when your hit really did damage.'],
      ['Kill Sound', 'A sound when you kill someone.'],
      ['Inventory Sort', 'One key sorts your inventory or a chest.'],
      ['Auto Reconnect', 'Joins the server again after you lose the connection.'],
      ['Entity Culling', 'More FPS: mobs and items behind walls are not drawn.'],
      ['Dynamic FPS', 'Fewer frames while another window is in front, so your computer stays cool.'],
      ['Skyboxify', 'Shows the custom skies of your own resource packs.'],
    ] },
    { title: '🎨  Styles', modules: [
      ['Complete Set', 'One click gives every item, your hearts, hunger and the hotbar the same style. 30 sets, from Iron, Gold and Diamond to Electric, Fire and Galaxy.'],
      ['Sky Textures', '31 skies: northern lights, galaxies, a black hole, ringed planets, sunsets and more.'],
      ['Mace Textures', '30 looks for your mace: the real vanilla mace in every color, plus shimmer, electric, fire, frost and sized variants.'],
      ['Sword Textures', '30 looks for swords: the vanilla sword recolored, with glowing, electric, blood and small/big/long variants.'],
      ['Axe Textures', '30 looks for axes, the vanilla axe in every color and finish.'],
      ['Pickaxe Textures', '30 looks for pickaxes, the vanilla pickaxe in every color and finish.'],
      ['Spear Textures', '30 looks, in your hand and in the inventory.'],
      ['Wind Charge Textures', '30 looks, and a thrown one gets the matching color.'],
      ['Ender Pearl Textures', '30 looks, also while the pearl flies.'],
      ['Golden Apple Textures', '30 looks for normal and enchanted golden apples.'],
      ['Totem Textures', '30 looks, also when one saves you.'],
      ['Elytra Textures', '30 looks for the elytra in your inventory.'],
      ['Rocket Textures', '30 looks for firework rockets.'],
      ['Heart Textures', '30 looks for the hearts above your hotbar.'],
      ['Hunger Textures', '30 looks for the hunger bar.'],
      ['Hotbar Textures', '30 looks for the hotbar and the slot you hold.'],
    ] },
    { title: '🚧  Work in progress', text: '# THIS IS NOT ALL!\n## More modules and features are already in the works.\n**The gravity client keeps growing, and every update comes to you automatically.**' },
  ],

  // Das Release-Event (/setup release). Zeiten mit deutscher Winterzeit (+01:00).
  // {date} und {countdown} zeigt Discord jedem in seiner eigenen Zeitzone an.
  release: {
    start: '2027-01-08T18:00:00+01:00',
    end: '2027-01-08T20:00:00+01:00',
    place: 'discord.gg/gravity-client',
    name: 'Client Release',
    event: 'The gravity client is finally here!\n\n• How to get it: open a ticket in this server\n• Free trial: you can also try the client for free for 1 day\n\nClick "Interested" and Discord will remind you when it starts.',
    title: 'Client Release',
    text: 'The gravity client is coming!\n\n**{date}**\n{countdown}\n\nPress **Interested** on the event and Discord will remind you.',
  },

  // Die Nachricht, die der Spieler mit seiner Lizenz bekommt (/license). {name}=Spielername, {code}=Lizenzcode, {version}=Client-Version.
  license: {
    title: 'Your gravity client license',
    full: 'Hey **{name}**, your purchase is complete — here is your license. It only works for the Minecraft name **{name}**.',
    trial: 'Hey **{name}**, here is your **1-day free trial** of the gravity client. It only works for the Minecraft name **{name}** and runs out 24 hours after it is made.',
    steps: '**How to install**\n**1.** Make sure you have **Fabric for Minecraft 1.21.11** and **Fabric API** installed.\n**2.** Put the file attached to this message into your **mods** folder.\n**3.** Start Minecraft. After the intro a window asks for your license.\n**4.** Paste the code below and press **Activate**. You only do this once.',
    codeTitle: 'Your license code (copy all of it)',
    footer: 'Keep this code to yourself. It only works for your name and cannot be used by anyone else.',
    missingKey: 'The license key file is missing. Put **license-key.pem** next to the bot on your Mac, then try again.',
    badName: 'Please give a valid Minecraft name (3-16 letters, numbers or _).',
    done: 'License for **{name}** sent in {where}.',
  },

  // Bis zum Release (Datum oben bei release) ist der Kauf gesperrt. Danach geht er von selbst auf und die Nachricht verschwindet.
  soon: {
    title: '⏳  Not released yet',
    text: 'The gravity client is **not released yet**, so you **cannot buy it** at the moment and **Buy Client** tickets are closed.\n\n**Release: {date}** ({countdown})\n\n🛠️ **Support tickets are open.** If you have a question or a problem, just press **Support**.',
    answer: 'The gravity client is not released yet, so this ticket cannot be opened right now. It comes out {date} ({countdown}). Support tickets are open.',
  },

  // Free-Trial-Channel (/setup trial): die erste Nachricht bleibt, der Hinweis verschwindet zum Release
  trial: {
    title: '🎁  Free Trial',
    text: 'Not sure yet? Try the gravity client **for 1 day, completely free**.\n\n**How to get it**\n**1.** Press the **Free Trial** button below to open a ticket\n**2.** Tell us your Minecraft name\n**3.** Our team answers in your ticket and gets you started',
    soonTitle: '⏳  Not available yet',
    soonText: 'Free trials start **with the release** of the gravity client. Until then you **cannot open a ticket** for one.\n\n**Release: {date}** ({countdown})',
  },

  // Die beiden Arten von Tickets
  // locked: erst ab dem Release, own: nicht im Ticket-Channel, sondern mit eigener Nachricht
  tickets: {
    buy: {
      locked: true,
      button: 'Buy Client', emoji: '🛒', channel: 'buy',
      title: 'Buy gravity client',
      text: 'Hey {user}, thanks for your interest!\n\nPlease tell us:\n• your Minecraft name\n• how you would like to pay: **€10 German Amazon gift card** or **1.5B on Donut SMP**\n\nPlease wait for our team before you send anything. Our team will answer soon.',
    },
    trial: {
      locked: true, own: true,
      button: 'Free Trial', emoji: '🎁', channel: 'trial',
      title: 'Free Trial',
      text: 'Hey {user}, great that you want to try the gravity client for 1 day!\n\nPlease tell us your Minecraft name. Our team will answer soon.',
    },
    support: {
      button: 'Support', emoji: '🛠️', channel: 'support',
      title: 'Support',
      text: 'Hey {user}, how can we help?\n\nPlease tell us:\n• what happened\n• your client version and the server you play on\n• a screenshot, if you have one\n\nOur team will answer soon.',
    },
  },
};
