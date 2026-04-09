async function submitContactForm(event) {
  event.preventDefault();
  const form = event.target;
  const message = document.getElementById("contact-message");
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Unable to send message.");
    }

    form.reset();
    message.textContent = data.message;
  } catch (error) {
    message.textContent = error.message;
  }
}

document.getElementById("contact-form")?.addEventListener("submit", submitContactForm);
