import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import gownRoutes from './routes/gowns.js';
import rentalRoutes from './routes/rentals.js';
import receiptRoutes from './routes/receipts.js';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
app.use(cors());
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.send('Gown Rental API is running...');
});

app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/gowns', gownRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/api/receipts', receiptRoutes);

app.listen(4000, () => console.log('Server running on port 4000'));
