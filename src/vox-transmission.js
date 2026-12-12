const voxUrl = "https://uselessfacts.jsph.pl/api/v2/facts/random?language=en";

class VoxTransmission extends HTMLElement {
	static observedAttributes = ["compact"];

	connectedCallback() {
		if (this.message) {
			return;
		}
		this.count = 0;
		this.loading = false;
		const heading = document.createElement("h3");
		heading.textContent = "Intercepted Vox Transmission";
		this.message = document.createElement("p");
		this.message.className = "vox-text";
		this.message.textContent = "No transmission yet. Press the button to listen in.";
		this.details = document.createElement("p");
		this.details.className = "vox-source";
		this.details.textContent = "Origin: unknown";
		this.nextButton = document.createElement("button");
		this.nextButton.type = "button";
		this.nextButton.textContent = "Intercept transmission";
		this.status = document.createElement("p");
		this.status.className = "vox-status";
		this.status.setAttribute("role", "status");
		this.append(heading, this.message, this.details, this.nextButton, this.status);
		this.nextButton.addEventListener("click", () => {
			this.loadTransmission();
		});
		this.updateMode();
	}
	async loadTransmission() {
		if (this.loading) {
			return;
		}
		this.loading = true;
		this.nextButton.setAttribute("aria-disabled", "true");
		this.status.textContent = "Receiving transmission...";
		this.status.dataset.state = "loading";
		try {
			const response = await fetch(voxUrl);
			if (!response.ok) {
				throw new Error("HTTP status " + response.status);
			}
			const data = await response.json();
			if (typeof data?.text !== "string" || typeof data?.source !== "string") {
				throw new Error("Response is missing text or source.");
			}
			this.message.textContent = data.text;
			this.details.textContent = "Origin: " + data.source;
			this.count = this.count + 1;
			this.status.textContent = "Transmission " + this.count + " received.";
			this.status.dataset.state = "success";
		} catch (error) {
			console.error("Could not load transmission.", error);
			this.status.textContent = "Transmission lost. Check your connection and press the button to try again.";
			this.status.dataset.state = "error";
		} finally {
			this.loading = false;
			this.nextButton.removeAttribute("aria-disabled");
		}
	}
	attributeChangedCallback(name) {
		if (name === "compact") {
			this.updateMode();
		}
	}
	updateMode() {
		if (!this.details) {
			return;
		}
		this.details.hidden = this.hasAttribute("compact");
	}
}

customElements.define("vox-transmission", VoxTransmission);

const modeKey = "hw5-vox-mode";

function readMode() {
	try {
		return localStorage.getItem(modeKey);
	} 
	catch (error) {
		return null;
	}
}
function saveMode(mode) {
	try {
		localStorage.setItem(modeKey, mode);
	} 
	catch (error) {
		console.warn("The vox mode preference could not be saved.");
	}
}
document.addEventListener("DOMContentLoaded", function () {
	const panel = document.querySelector("vox-transmission");
	const modeButton = document.querySelector("#vox-mode");

	function updateModeButton() {
		if (panel.hasAttribute("compact")) {
			modeButton.textContent = "Show transmission details";
		} else {
			modeButton.textContent = "Hide transmission details";
		}
	}
	function applyMode(mode) {
		if (mode === "compact") {
			panel.setAttribute("compact", "");
		} else {
			panel.removeAttribute("compact");
		}
		updateModeButton();
	}
	const savedMode = readMode();
	if (savedMode === "compact" || savedMode === "expanded") {
		applyMode(savedMode);
	} else {
		applyMode("expanded");
	}
	modeButton.addEventListener("click", function () {
		let next = "compact";
		if (panel.hasAttribute("compact")) {
			next = "expanded";
		}
		applyMode(next);
		saveMode(next);
	});
	modeButton.hidden = false;
});