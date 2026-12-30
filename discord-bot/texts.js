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

  // Das Release-Event (/setup release). Zeiten mit deutscher Winterzeit (+01:00).
  // {date} und {countdown} zeigt Discord jedem in seiner eigenen Zeitzone an.
  release: {
    start: '2027-01-15T18:00:00+01:00',
    end: '2027-01-15T20:00:00+01:00',
    place: 'discord.gg/gravity-client',
    name: 'Client Release',
    event: 'The gravity client is finally here!\n\n• Price: €10 German Amazon gift card or 1.5B on Donut SMP\n• How to get it: open a ticket in this server\n\nClick "Interested" and Discord will remind you when it starts.',
    title: 'Client Release',
    text: 'The gravity client is coming!\n\n**{date}**\n{countdown}\n\nPress **Interested** on the event and Discord will remind you.',
  },

  // Die beiden Arten von Tickets
  tickets: {
    buy: {
      button: 'Buy Client', emoji: '🛒', channel: 'buy',
      title: 'Buy gravity client',
      text: 'Hey {user}, thanks for your interest!\n\nPlease tell us:\n• your Minecraft name\n• how you would like to pay: **€10 German Amazon gift card** or **1.5B on Donut SMP**\n\nPlease wait for our team before you send anything. Our team will answer soon.',
    },
    support: {
      button: 'Support', emoji: '🛠️', channel: 'support',
      title: 'Support',
      text: 'Hey {user}, how can we help?\n\nPlease tell us:\n• what happened\n• your client version and the server you play on\n• a screenshot, if you have one\n\nOur team will answer soon.',
    },
  },
};
