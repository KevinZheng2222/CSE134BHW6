const archiveCounts = ["3", "6"];

class FactionArchive extends HTMLElement {
	static observedAttributes = ["count"];

	connectedCallback() {
		if (this.status) {
			return;
		}
		this.status = document.createElement("p");
		this.status.className = "archive-status";
		this.status.setAttribute("role", "status");
		this.list = document.createElement("ol");
		this.button = document.createElement("button");
		this.button.type = "button";
		this.button.textContent = "Reload results";
		this.button.addEventListener("click", () => this.load());
		this.fallback = this.querySelector(".archive-fallback");
		this.prepend(this.status, this.list, this.button);
		if (this.fallback) {
			this.append(this.fallback);
		}
		this.load();
	}

	attributeChangedCallback(name, oldValue, newValue) {
		if (this.status && oldValue !== newValue) {
			this.load();
		}
	}

	async load() {
		const topic = this.getAttribute("topic");
		const count = archiveCounts.includes(this.getAttribute("count")) ? this.getAttribute("count") : "3";
		const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*"
			+ "&generator=search&gsrnamespace=0&gsrlimit=" + count
			+ "&gsrsearch=" + encodeURIComponent(topic)
			+ "&prop=extracts|info&exintro=1&explaintext=1&exsentences=2&inprop=url";

		this.button.setAttribute("aria-disabled", "true");
		this.status.textContent = "Searching the archive...";
		this.status.dataset.state = "loading";

		try {
			const response = await fetch(url);
			if (!response.ok) {
				throw new Error("HTTP status " + response.status);
			}
			const data = await response.json();
			const pages = data?.query?.pages ?? [];
			if (!Array.isArray(pages)) {
				throw new Error("Unexpected response shape.");
			}
			pages.sort((a, b) => a.index - b.index);

			this.list.replaceChildren();
			for (const page of pages) {
				if (typeof page.title !== "string" || typeof page.fullurl !== "string") {
					continue;
				}
				const item = document.createElement("li");
				const link = document.createElement("a");
				link.href = page.fullurl;
				link.textContent = page.title;
				const heading = document.createElement("h3");
				heading.append(link);
				item.append(heading);
				if (typeof page.extract === "string") {
					const summary = document.createElement("p");
					summary.textContent = page.extract;
					item.append(summary);
				}
				this.list.append(item);
			}
			this.status.textContent = "Showing " + this.list.children.length + " articles from Wikipedia.";
			this.status.dataset.state = "success";
			this.button.textContent = "Reload results";
		} catch (error) {
			console.error("Could not load archive.", error);
			this.status.textContent = "The archive could not be reached. Check your connection and press \"Try again\".";
			this.status.dataset.state = "error";
			this.button.textContent = "Try again";
		} finally {
			this.button.removeAttribute("aria-disabled");
		}
	}
}
const countKey = "archive-count";
const archive = document.querySelector("faction-archive");
const toggle = document.querySelector("#archive-count");

function readCount() {
	try { return localStorage.getItem(countKey); } catch (e) { return null; }
}
function saveCount(value) {
	try { localStorage.setItem(countKey, value); } catch (e) { console.warn("Could not save preference."); }
}
function updateToggle() {
	toggle.textContent = archive.getAttribute("count") === "6" ? "Show fewer results" : "Show more results";
}

const saved = readCount();
if (archive && archiveCounts.includes(saved)) {
	archive.setAttribute("count", saved);
}

customElements.define("faction-archive", FactionArchive);

if (archive && toggle) {
	toggle.addEventListener("click", function () {
		const next = archive.getAttribute("count") === "6" ? "3" : "6";
		archive.setAttribute("count", next);
		saveCount(next);
		updateToggle();
	});
	updateToggle();
	toggle.hidden = false;
}