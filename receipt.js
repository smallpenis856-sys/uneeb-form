// Older Apps Script deployments accept four documents. Keep proof with the certificate.
async function bundleReceipt(files) {
  const { PDFDocument } = PDFLib;
  const proof = files.paymentScreenshot;
  const image = async (pdf,file) => {
    const img = await (/\.png$/i.test(file.name) ? pdf.embedPng(file.data) : pdf.embedJpg(file.data));
    const page = pdf.addPage([595,842]);
    const {width,height} = img.scaleToFit(555,802);
    page.drawImage(img,{x:(595-width)/2,y:(842-height)/2,width,height});
  };
  const cert = files.certificate;
  if (!/\.(pdf|png|jpe?g)$/i.test(cert.name)) throw Error('Please upload your certificate as PDF, JPG or PNG to include payment proof.');
  let bytes;
  try {
    const pdf = await PDFDocument.create();
    if (/\.pdf$/i.test(cert.name)) {
      const original = await PDFDocument.load(cert.data);
      const pages = await pdf.copyPages(original, original.getPageIndices());
      for (const page of pages) pdf.addPage(page);
    } else await image(pdf,cert);
    await image(pdf,proof);
    bytes = await pdf.save();
  } catch {
    throw Error('Unable to combine your certificate and payment screenshot. Use clear JPG or PNG images or an unlocked PDF certificate.');
  }
  if (bytes.length > 5242880) throw Error('Please use smaller images. The combined certificate and payment proof must fit within 5 MB.');
  files.certificate = await readFile(new File([bytes],'certificate-and-payment.pdf',{type:'application/pdf'}));
  delete files.paymentScreenshot;
}
