# Amritanshu Kumar Shandilya

[Engineering portfolio](https://shandilya-pied.vercel.app/) · VLSI, RTL and FPGA work at LNMIIT Jaipur.

## Explore

- Use the slider or click the processor to assemble it. Select a plus sign to inspect a layer. The illustration is a conceptual package, not a fabricated device.
- [Encrypted MRI classification](https://shandilya-pied.vercel.app/#mini-project) includes a LUT capacity comparison, timing closure and experimental results.
- [RISC-V SPI controller](https://shandilya-pied.vercel.app/#spi) lets you choose eight bits and simulate a Mode 0 transfer. Sending updates the homepage traces and the orange waveform beside Kumar for this visit. [Hardware measurements](https://github.com/shandi1ya/RISC-V-FPGA-IP-Development-Internship/tree/main/Task6/spi_master) are documented separately.
- [Smart pillow](https://shandilya-pied.vercel.app/#pillow) describes an ESP32 sensor fusion prototype.

## Local preview

From the repository root run `python3 -m http.server 8000 --bind 127.0.0.1`, then open [localhost:8000](http://localhost:8000). No package installation, build step, account or secret is needed.

The public copy and case studies live in `index.html`. The résumé opens in a new tab, with a separate download in Contact. Replace `Amritanshu-Shandilya-Resume.pdf` to update it. Anyone with the link can read this file, including its contact information. Check any replacement before committing it.

The default theme is light. Theme and animation preferences are stored locally in the browser. Reduced motion is respected by default. The site has no backend, accounts, tracking scripts or database.

## Release checks

Run `node --check main.js`, `node --check preferences.js` and `python3 checks/portfolio.py`. Try the following in a browser at phone and desktop widths.

1. Click the chip and drag the slider. Check each layer at full separation. Use Escape to close an annotation.
2. Select Edit byte, toggle Bit 0 and send. Starting at A6, expect A7 in the receive display and on the homepage after closing.
3. Change themes and pause animation. Refresh to check persistence.
4. Filter projects and open each case study. Test direct links, Back and Escape.
5. Verify both View resume links, the download and the contact actions.

Vercel serves the repository root. Production tracks main. Header rules are in `vercel.json`. Third-party font licences are in `fonts/`. The custom display font contains only the capital letters used in the name. Restore a known working deployment from Vercel or revert the change in Git and verify the live homepage, project links and PDF.
