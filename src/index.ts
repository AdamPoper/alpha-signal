import express from 'express';
import cors from 'cors';

import authRouter from './routes/auth.routes';
import userRouter from './routes/user.routes';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/alpha-signal/api/v1/auth', authRouter);
app.use('/alpha-signal/api/v1/user', userRouter);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});