(function () {
  const elements = window.CSIT_PERIODIC_ELEMENTS || [];
  const roster = [
    { name: "Maadhav", role: "President", photo: "Images/Team/maadhav.jpg", symbol: "Ma" },
    { name: "Chetan", role: "Secretary", photo: "Images/Team/chetan.jpg", symbol: "Ch" },
    { name: "Ranchanaa", role: "Content", photo: "Images/Team/ranchanaa.jpeg", symbol: "Ra" },
    { name: "Joyraj", role: "Events", photo: "Images/Team/joy.jpg", symbol: "Jo" },
    { name: "Priya", role: "Design", photo: "Images/Team/priya.png", symbol: "Pr" },
    { name: "Aryaman", role: "Outreach", photo: "Images/Team/aryaman.jpg", symbol: "Ar" },
    { name: "Aditya", role: "Web Dev", photo: "Images/Team/aditya.jpeg", symbol: "Ad" },  
    { name: "Gehna", role: "Merch & Logistics", photo: "Images/Team/gehna.jpg", symbol: "Ge" },
    { name: "Mahalakshmi", role: "Spokesperson", photo: "Images/Team/mahalakshmi.jpg", symbol: "Mh" },
    { name: "Apsara", role: "Consultant PhD", photo: "Images/Team/apsara.jpg", symbol: "Ap" },
    { name: "Reshma", role: "Consultant PhD", photo: "Images/Team/reshma.jpeg", symbol: "Re" },
    { name: "Shreetam", role: "Consultant PhD", photo: "Images/Team/shreetam.jpg", symbol: "Sr" },
    { name: "Dr. Rajendra Kurapati", role: "FIC", photo: "Images/Team/khurapati.png", symbol: "Ra" },
  ];
  const teamGrid = document.getElementById("team-grid");
  if (!teamGrid) return;

  elements.slice(0, 13).forEach((element, index) => {
    const member = roster[index] || {};
    const card = document.createElement("article");
    card.className = "team-member-card";
    if (member.photo) card.classList.add("has-photo");
    card.setAttribute("role", "listitem");
    card.setAttribute(
      "aria-label",
      member.name
        ? `${member.name}, ${member.role}`
        : `Core committee placeholder ${index + 1}`
    );

    const topLine = document.createElement("div");
    topLine.className = "team-member-topline";
    const number = document.createElement("span");
    number.textContent = String(element.number).padStart(2, "0");
    const group = document.createElement("span");
    group.textContent = "CORE";
    topLine.append(number, group);

    const identity = document.createElement("div");
    identity.className = "team-member-identity";

    let photo = null;
    if (member.photo) {
      photo = document.createElement("img");
      photo.className = "team-member-photo";
      photo.src = member.photo;
      photo.alt = `${member.name} portrait`;
      photo.loading = "lazy";
    }

    const identityElement = document.createElement("div");
    identityElement.className = "team-member-identity-element";
    const symbol = document.createElement("strong");
    symbol.className = "team-member-symbol";
    symbol.textContent = member.symbol || element.symbol;

    const elementName = document.createElement("span");
    elementName.className = "team-element-name";
    elementName.textContent = element.name;
    if (member.symbol) elementName.hidden = true;
    identityElement.append(symbol, elementName);
    identity.appendChild(identityElement);

    const divider = document.createElement("span");
    divider.className = "team-member-divider";

    const name = document.createElement("h3");
    name.textContent = member.name || "Name to be added";
    const role = document.createElement("p");
    role.textContent = member.role || "Role to be added";

    card.append(topLine, identity, divider, name, role);
    if (photo) card.prepend(photo);
    teamGrid.appendChild(card);
  });
})();
