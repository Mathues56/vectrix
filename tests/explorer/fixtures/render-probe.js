// Harmless fixture: reports whether its own stylesheet applied.
document.documentElement.setAttribute("data-probe", "js-ran");

try {
  const body = getComputedStyle(document.body);
  const text = getComputedStyle(document.getElementById("probe-text"));

  parent.postMessage(
    {
      type: "vx:probe",
      sheetApplied: body.backgroundColor === "rgb(9, 9, 9)",
      probeColor: text.color,
      fontFamily: body.fontFamily
    },
    "*"
  );
} catch (error) {
  parent.postMessage({ type: "vx:probe", error: String(error) }, "*");
}
