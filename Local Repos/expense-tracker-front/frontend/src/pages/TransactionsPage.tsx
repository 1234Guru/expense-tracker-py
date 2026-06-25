import { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import { categoriesApi, transactionsApi } from '../services/api';
import type { Category, Transaction } from '../types';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  amount: '',
  currency: 'USD',
  date: new Date().toISOString().slice(0, 10),
  category_id: '',
  description: '',
  tags: '',
};

export default function TransactionsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    const [txRes, catRes] = await Promise.all([transactionsApi.list(), categoriesApi.list()]);
    setTransactions(txRes.data);
    setCategories(catRes.data);
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...emptyForm,
      currency: user?.settings?.default_currency || 'USD',
    });
    setOpen(true);
  };

  const openEdit = (tx: Transaction) => {
    setEditing(tx);
    setForm({
      amount: String(tx.amount),
      currency: tx.currency,
      date: tx.date,
      category_id: tx.category_id ? String(tx.category_id) : '',
      description: tx.description || '',
      tags: (tx.tags || []).join(', '),
    });
    setOpen(true);
  };

  const handleSave = async () => {
    const payload = {
      amount: Number(form.amount),
      currency: form.currency,
      date: form.date,
      category_id: form.category_id ? Number(form.category_id) : null,
      description: form.description || null,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    if (editing) {
      await transactionsApi.update(editing.id, payload);
    } else {
      await transactionsApi.create(payload);
    }
    setOpen(false);
    await load();
  };

  const handleDelete = async (id: number) => {
    await transactionsApi.remove(id);
    await load();
  };

  const categoryName = (id: number | null) =>
    categories.find((c) => c.id === id)?.name || 'Uncategorized';

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4" fontWeight={700}>
          Transactions
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          Add Transaction
        </Button>
      </Stack>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Date</TableCell>
            <TableCell>Description</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {transactions.map((tx) => (
            <TableRow key={tx.id}>
              <TableCell>{tx.date}</TableCell>
              <TableCell>{tx.description || '-'}</TableCell>
              <TableCell>{categoryName(tx.category_id)}</TableCell>
              <TableCell>
                {tx.currency} {tx.amount.toFixed(2)}
              </TableCell>
              <TableCell align="right">
                <IconButton onClick={() => openEdit(tx)} size="small">
                  <EditIcon />
                </IconButton>
                <IconButton onClick={() => handleDelete(tx.id)} size="small" color="error">
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? 'Edit Transaction' : 'New Transaction'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Amount"
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
            <TextField
              label="Currency"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            />
            <TextField
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              select
              label="Category"
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            >
              <MenuItem value="">None</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id} value={String(c.id)}>
                  {c.name} ({c.type})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <TextField
              label="Tags (comma separated)"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
