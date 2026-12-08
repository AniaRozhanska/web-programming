import express from 'express';
import sensors from './data/sensors.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());



app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running (v2)' });
});

app.get('/api/sensors', (req, res) => {
  res.json(sensors);
});



app.get('/api/sensors/active', (req, res) => {
  const activeSensors = sensors.filter((item) => item.status === 'active');
  res.json(activeSensors);
});


app.get('/api/sensors/noisy', (req, res) => {
  const min = req.query.min === undefined ? 70 : Number(req.query.min);

  if (Number.isNaN(min)) {
    return res.status(400).json({ message: 'Parameter min must be a number' });
  }

  const noisySensors = sensors.filter((item) => item.noiseLevel > min);
  res.json(noisySensors);
});


app.get('/api/sensors/district/:district', (req, res) => {
  const district = req.params.district.toLowerCase();
  const result = sensors.filter((item) => item.district.toLowerCase() === district);

  if (result.length === 0) {
    return res.status(404).json({ message: 'No sensors in this district' });
  }

  res.json(result);
});


app.get('/api/stats', (req, res) => {
  const total = sensors.length;
  const active = sensors.filter((item) => item.status === 'active').length;
  const levels = sensors.map((item) => item.noiseLevel);
  const averageNoise = Math.round((levels.reduce((sum, v) => sum + v, 0) / total) * 10) / 10;

  res.json({
    total,
    active,
    inactive: total - active,
    averageNoise,
    maxNoise: Math.max(...levels),
    minNoise: Math.min(...levels)
  });
});


app.get('/api/sensors/:id', (req, res) => {
  const sensorId = Number(req.params.id);
  const sensor = sensors.find((item) => item.id === sensorId);

  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }

  res.json(sensor);
});


app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});


app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});