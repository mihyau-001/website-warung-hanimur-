// Membaca file .env secara manual agar terbaca oleh konfigurasi Prisma
require('dotenv').config();

module.exports = {
  datasource: {
    url: process.env.DATABASE_URL,
  },
};