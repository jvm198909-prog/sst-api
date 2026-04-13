export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { nombre, cedula, empresa, correo, fecha, respuestas, firma } = req.body;

  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const CORREO_EMPRESA = 'sst.mob2024@gmail.com';

  const pregs = ['Que es SST','Objetivo induccion','Politica SST','Politica alcohol/tabaco/SPA','Que no esta permitido','Deberes empresa','Deberes empleados','Afiliaciones','ARL afiliado','Grupos apoyo','Emergencia','Riesgos','Accidente trabajo','Incidente trabajo','Reporte accidente'];
  let tabla = pregs.map((p, i) => `<tr><td style="padding:6px;border:1px solid #ddd">${i+1}. ${p}</td><td style="padding:6px;border:1px solid #ddd;color:#dc2626;font-weight:bold">${respuestas['q'+(i+1)] || '-'}</td></tr>`).join('');

  const html = `
    <h2 style="color:#dc2626">Examen SST - ${nombre}</h2>
    <p><b>Empresa:</b> ${empresa} | <b>Cédula:</b> ${cedula} | <b>Correo:</b> ${correo} | <b>Fecha:</b> ${fecha}</p>
    <h3>Respuestas</h3>
    <table style="border-collapse:collapse;width:100%">${tabla}</table>
    <h3>Firma digital</h3>
    <img src="${firma}" style="max-width:300px;border:1px solid #ddd;border-radius:8px" />
  `;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'SST Examenes <onboarding@resend.dev>',
      to: [CORREO_EMPRESA],
      subject: `Examen SST - ${nombre} - ${fecha}`,
      html: html
    })
  });

  const data = await response.json();
  if (!response.ok) return res.status(500).json({ error: data });
  return res.status(200).json({ success: true });
}
