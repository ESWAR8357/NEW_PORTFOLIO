// Shared server/client portfolio FAQ. This is explicitly a non-AI fallback.
(function (root, factory) {
  const answer = factory();
  if (typeof module === "object" && module.exports) module.exports = answer;
  else root.portfolioFaq = answer;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  return function answerPortfolio(question, portfolio) {
    if (!portfolio || typeof question !== "string") return "The portfolio details are loading. Please try again, or browse the [Contact](#contact) section.";
    const q = question.toLowerCase().trim();
    const {profile,projects,education,experience,certificates,skills}=portfolio;
    const matched = projects.items.find(p => q.includes(p.title.toLowerCase()) ||
      (p.title.toLowerCase().includes("skillbridge") && /skillbridge/.test(q)) ||
      (p.title.toLowerCase().includes("certificate management") && /edcms|event cert/.test(q)));
    if (matched) return matched.title + ": " + matched.description + " [Projects](#work)";
    if (/certif|credly|badge|mongodb associate|aws cloud|servicenow certified/.test(q)) {
      const badges = certificates.credly.badges;
      const exact = badges.find(b=>q.includes(b.name.toLowerCase()));
      if (exact) return exact.name + " — issued by " + exact.issuer + ", " + exact.issued + ". Verify it in [Certificates](#certificates).";
      return "Verified credentials include " + badges.slice(0,3).map(b=>b.name).join(", ") + ". All " + badges.length + " Credly badges and training certificates are available in [Certificates](#certificates).";
    }
    if (/project|built|portfolio work|application|demo|website/.test(q) && !/contact|hire|resume|résumé/.test(q)) return "Eswar has showcased " + projects.items.length + " projects: " + projects.items.map(p=>p.title).join(", ") + ". Explore screenshots, live demos and source code in [Projects](#work).";
    if (/skill|technolog|tech stack|language|framework|tool|react|java|node|mongo|express|frontend|backend/.test(q) && !/job|hire|available/.test(q)) return "Eswar's listed tools include " + skills.items.map(x=>x.name).join(", ") + ". [Technical Skills](#tools)";
    if (/degree|educat|college|university|cgpa|gpa|graduat|studied/.test(q)) return education.items[0].degree + " at " + education.items[0].school + " (" + education.items[0].period + "), CGPA " + education.items[0].score + ". [Education](#education)";
    if (/internship|experience|training|worked/.test(q)) return "His listed experience includes " + experience.items.map(x=>x.title+" at "+x.organization).join("; ") + ". [Experience](#experience)";
    if (/job|available|hire|role|opportunit|full.time/.test(q)) return profile.status + " [Contact](#contact)";
    if (/contact|email|phone|whatsapp|linkedin|github|resume|résumé|cv|reach/.test(q)) return "Use the links for LinkedIn, GitHub, résumé and other public contact channels in the [Contact](#contact) section.";
    if (/hello|^hi\b|^hey\b|who|about|introduce|name/.test(q)) return profile.name + " is a " + profile.role + ". " + profile.intro + " [Home](#home)";
    return "I can help with the information listed on this portfolio, including Eswar's projects, technical skills, education, credentials and contact options. Ask about one of those topics or visit [Contact](#contact).";
  };
});
