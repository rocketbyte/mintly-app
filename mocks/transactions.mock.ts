import { TransactionSource, type Transaction } from '@/types';

const now = () => new Date().toISOString();
const MOCK_USER = 'mock';

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1',  user_id: MOCK_USER, date: '2026-04-18', time: '08:14', merchant: 'Blue Bottle Coffee',    amount: -6.75,    category: 'food',          source: TransactionSource.Email, account: 'Chase •4291', note: 'Oat latte', is_income: false, created_at: now() },
  { id: 't2',  user_id: MOCK_USER, date: '2026-04-18', time: '07:02', merchant: 'Lyft',                  amount: -18.40,   category: 'transport',     source: TransactionSource.Email, account: 'Amex •1008', is_income: false, created_at: now() },
  { id: 't3',  user_id: MOCK_USER, date: '2026-04-17', time: '19:45', merchant: 'Whole Foods Market',    amount: -142.18,  category: 'groceries',     source: TransactionSource.Sms,   account: 'Chase •4291', is_income: false, created_at: now() },
  { id: 't4',  user_id: MOCK_USER, date: '2026-04-17', time: '14:22', merchant: 'CVS Pharmacy',          amount: -23.50,   category: 'health',        source: TransactionSource.Email, account: 'Amex •1008', is_income: false, created_at: now() },
  { id: 't5',  user_id: MOCK_USER, date: '2026-04-16', time: '09:00', merchant: 'Con Edison',            amount: -89.44,   category: 'services',      source: TransactionSource.Email, account: 'Chase •4291', note: 'Electric bill', is_income: false, created_at: now() },
  { id: 't6',  user_id: MOCK_USER, date: '2026-04-15', time: '20:11', merchant: 'Netflix',               amount: -15.99,   category: 'entertainment', source: TransactionSource.Email, account: 'Amex •1008', is_income: false, created_at: now() },
  { id: 't7',  user_id: MOCK_USER, date: '2026-04-15', time: '12:30', merchant: 'Sweetgreen',            amount: -14.25,   category: 'food',          source: TransactionSource.Email, account: 'Chase •4291', is_income: false, created_at: now() },
  { id: 't8',  user_id: MOCK_USER, date: '2026-04-14', time: '18:04', merchant: 'Uniqlo',                amount: -87.30,   category: 'shopping',      source: TransactionSource.Email, account: 'Amex •1008', is_income: false, created_at: now() },
  { id: 't9',  user_id: MOCK_USER, date: '2026-04-14', time: '08:50', merchant: 'MTA',                   amount: -2.90,    category: 'transport',     source: TransactionSource.Sms,   account: 'Chase •4291', is_income: false, created_at: now() },
  { id: 't10', user_id: MOCK_USER, date: '2026-04-13', time: '22:00', merchant: 'Equinox',               amount: -215.00,  category: 'health',        source: TransactionSource.Email, account: 'Amex •1008', note: 'Monthly membership', is_income: false, created_at: now() },
  { id: 't11', user_id: MOCK_USER, date: '2026-04-12', time: '19:20', merchant: 'Rossa Osteria',         amount: -68.50,   category: 'food',          source: TransactionSource.Email, account: 'Amex •1008', is_income: false, created_at: now() },
  { id: 't12', user_id: MOCK_USER, date: '2026-04-11', time: '15:10', merchant: 'Amazon',                amount: -42.99,   category: 'shopping',      source: TransactionSource.Email, account: 'Chase •4291', is_income: false, created_at: now() },
  { id: 't13', user_id: MOCK_USER, date: '2026-04-10', time: '11:00', merchant: 'Payroll — Acme Inc',    amount: 4820.00,  category: 'income',        source: TransactionSource.Email, account: 'Chase •4291', is_income: true,  created_at: now() },
  { id: 't14', user_id: MOCK_USER, date: '2026-04-09', time: '09:15', merchant: 'Spotify',               amount: -11.99,   category: 'entertainment', source: TransactionSource.Email, account: 'Amex •1008', is_income: false, created_at: now() },
  { id: 't15', user_id: MOCK_USER, date: '2026-04-08', time: '17:45', merchant: "Trader Joe's",          amount: -64.20,   category: 'groceries',     source: TransactionSource.Sms,   account: 'Chase •4291', is_income: false, created_at: now() },
  { id: 't16', user_id: MOCK_USER, date: '2026-04-07', time: '13:30', merchant: 'Verizon Wireless',      amount: -78.00,   category: 'services',      source: TransactionSource.Email, account: 'Chase •4291', is_income: false, created_at: now() },
  { id: 't17', user_id: MOCK_USER, date: '2026-04-06', time: '20:50', merchant: 'AMC Theatres',          amount: -32.00,   category: 'entertainment', source: TransactionSource.Email, account: 'Amex •1008', is_income: false, created_at: now() },
  { id: 't18', user_id: MOCK_USER, date: '2026-04-05', time: '12:00', merchant: 'Joe & The Juice',       amount: -9.80,    category: 'food',          source: TransactionSource.Email, account: 'Chase •4291', is_income: false, created_at: now() },
  { id: 't19', user_id: MOCK_USER, date: '2026-04-03', time: '10:00', merchant: 'Landlord — April Rent', amount: -2150.00, category: 'home',          source: TransactionSource.Email, account: 'Chase •4291', is_income: false, created_at: now() },
  { id: 't20', user_id: MOCK_USER, date: '2026-04-02', time: '14:20', merchant: 'One Medical',           amount: -199.00,  category: 'health',        source: TransactionSource.Email, account: 'Amex •1008', is_income: false, created_at: now() },
];
