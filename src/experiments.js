document.addEventListener("DOMContentLoaded", function () {
	const canvas = document.getElementById("banner");
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "goldenrod";
	ctx.fillRect(10, 10, 280, 80);
	ctx.fillStyle = "black";
	ctx.font = "24px serif";
	ctx.fillText("WH40K", 110, 60);
	ctx.strokeStyle = "darkred";
	ctx.lineWidth = 6;
	ctx.strokeRect(3, 3, 294, 94);
});