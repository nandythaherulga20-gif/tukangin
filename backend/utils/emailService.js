const nodemailer = require('nodemailer');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanHeader(str) {
  return String(str ?? '').replace(/[\r\n]+/g, ' ').trim();
}

/**
 * Mengirim notifikasi email ke Admin saat pesanan baru masuk (Sequence Diagram 10).
 * Dibungkus try-catch agar kegagalan SMTP tidak memblokir respons pembuatan pesanan.
 */
async function sendNewOrderNotification(orderData) {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@tukangin.id';
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpUser || !smtpPass) {
      console.log(
        `[EmailService] SMTP_USER/SMTP_PASS belum dikonfigurasi. Simulasi notifikasi pesanan #${orderData.pesananId} ke ${adminEmail}:`,
        `${orderData.customerNama} memesan ${orderData.tukangNama} (${orderData.kategoriNama})`
      );
      return { sent: false, reason: 'SMTP not configured' };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT, 10) || 587,
      secure: parseInt(process.env.SMTP_PORT, 10) === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const mailOptions = {
      from: `"Tukangin Bandar Lampung" <${smtpUser}>`,
      to: adminEmail,
      subject: `[Pesanan Baru #${cleanHeader(orderData.pesananId)}] ${cleanHeader(orderData.kategoriNama)} - ${cleanHeader(orderData.customerNama)}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1E293B;">
          <h2 style="color: #1E3A5F;">Pesanan Baru Masuk (#${escapeHtml(orderData.pesananId)})</h2>
          <p>Halo Admin, terdapat pengajuan pesanan jasa tukang baru yang perlu ditindaklanjuti:</p>
          <table style="border-collapse: collapse; width: 100%; max-width: 600px;">
            <tr><td style="padding: 6px; font-weight: bold;">Customer</td><td style="padding: 6px;">${escapeHtml(orderData.customerNama)} (${escapeHtml(orderData.customerNoHp || '-')})</td></tr>
            <tr><td style="padding: 6px; font-weight: bold;">Tukang Dipilih</td><td style="padding: 6px;">${escapeHtml(orderData.tukangNama)} (${escapeHtml(orderData.tukangNoHp || '-')})</td></tr>
            <tr><td style="padding: 6px; font-weight: bold;">Kategori Keahlian</td><td style="padding: 6px;">${escapeHtml(orderData.kategoriNama)}</td></tr>
            <tr><td style="padding: 6px; font-weight: bold;">Deskripsi Pekerjaan</td><td style="padding: 6px;">${escapeHtml(orderData.deskripsiPekerjaan)}</td></tr>
            <tr><td style="padding: 6px; font-weight: bold;">Alamat Proyek</td><td style="padding: 6px;">${escapeHtml(orderData.alamatProyek)}</td></tr>
            <tr><td style="padding: 6px; font-weight: bold;">Tanggal Mulai</td><td style="padding: 6px;">${escapeHtml(orderData.tanggalMulai)}</td></tr>
          </table>
          <p style="margin-top: 16px;">Silakan hubungi tukang terkait via telepon dan perbarui status pesanan di Dashboard Admin.</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[EmailService] Notifikasi pesanan #${orderData.pesananId} terkirim: ${info.messageId}`);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[EmailService] Gagal mengirim email notifikasi ke Admin:', err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = { sendNewOrderNotification };
