
    const destination = new URL(location.pathname + location.search + location.hash, "https://belajarskd.pages.dev");
    document.getElementById("target").href = destination.href;
    location.replace(destination.href);
  