const CHRISTMAS_CAMPAIGN_END = new Date("2027-01-05T23:59:59-03:00");

export function isChristmasCampaignActive() {
  return new Date() <= CHRISTMAS_CAMPAIGN_END;
}

export function getChristmasWhatsAppUrl(
  phone: string,
  visitorName: string,
  loggedUserFirstName: string,
) {
  const normalizedPhone = phone.replace(/\D/g, "");

  const phoneWithCountryCode = normalizedPhone.startsWith("55")
    ? normalizedPhone
    : `55${normalizedPhone}`;

  const visitorFirstName = visitorName.trim().split(/\s+/)[0] || visitorName;
  const senderName = loggedUserFirstName || "equipe";

  const message = encodeURIComponent(
    `Olá, ${visitorFirstName}! Tudo bem? Sou ${senderName} da Paz Church Curitiba 💛

Faço parte da equipe de consolidação e estou passando aqui só pra dizer que foi uma alegria MUITO grande ter você com a gente na Cantata de Natal! Que bom que você veio!

A sua presença fez toda a diferença naquela noite, e a gente ficou muito feliz em te receber.

E eu não queria deixar passar: a gente vai ter o nosso *Culto de Primícias na virada do ano*,  dia: 31 de dezembro ás 22h30, vai ser um momento muito especial pra entregar o ano novo nas mãos de Deus, e eu queria muito te convidar pra estar com a gente de novo! 🙏✨

E também queria te convidar pra conhecer uma *célula* pertinho de você. É um momento mais intimista, com café, conversa, oração e palavra. É onde a gente realmente cria família, sabe? Tenho certeza que você vai se sentir em casa.

Me conta, você é de qual bairro? Assim eu já te indico a célula mais pertinho de você.

Será um prazer te receber de novo! Você é muito bem-vindo(a) aqui. Deus te abençoe muito! 🤍`,
  );

  return `https://wa.me/${phoneWithCountryCode}?text=${message}`;
} 