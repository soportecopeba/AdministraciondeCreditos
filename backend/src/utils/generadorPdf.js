const {
  PDFDocument,
  StandardFonts,
  rgb
} = require("pdf-lib");

const fs = require("fs");
const path = require("path");

exports.generarPdfAutorizacion = async (datos) => {
console.log("================================");
console.log("GENERANDO PDF");
console.log("DIRNAME:", __dirname);

const plantillaPath = path.join(
  __dirname,
  "../templates/carta_consentimiento.pdf"
);


console.log("PLANTILLA:", plantillaPath);

console.log(
  "EXISTE:",
  fs.existsSync(plantillaPath)
);
  const plantillaBytes =
    fs.readFileSync(
      plantillaPath
    );

  const pdfDoc =
    await PDFDocument.load(
      plantillaBytes
    );

  const page =
    pdfDoc.getPages()[0];

  const font =
    await pdfDoc.embedFont(
      StandardFonts.TimesRoman
    );


    console.log(
  "ANCHO:",
  page.getWidth()
);

console.log(
  "ALTO:",
  page.getHeight()
);

  /*
  pdf-lib usa origen abajo-izquierda
  */
  
const altura = page.getHeight();
// FECHA
page.drawText(datos.fecha, {
  x: 210,
  y: 690,
  size: 11,
  font
});

// CODIGO
page.drawText(datos.codigo_asociado, {
  x: 460,
  y: 690,
  size: 11,
  font
});

// NOMBRE
page.drawText(datos.nombre_completo, {
  x: 120,
  y: 648,
  size: 11,
  font
});

// DPI
page.drawText(datos.numero_documento, {
  x: 250,
  y: 605,
  size: 11,
  font
});

// EXTENDIDO
page.drawText(datos.extendido_en, {
  x: 170,
  y: 565,
  size: 11,
  font
});

const pdfBytes =
    await pdfDoc.save();

  const nombreLimpio =
    datos.nombre_completo
      .replace(/\s+/g, "_")
      .replace(/[^\w]/g, "");

  const nombreArchivo =
    `AUTORIZACION_${datos.codigo_asociado}_${nombreLimpio}.pdf`;

  const rutaArchivo =
    path.join(
      "uploads",
      nombreArchivo
    );

  fs.writeFileSync(
    rutaArchivo,
    pdfBytes
  );

  return rutaArchivo;
};