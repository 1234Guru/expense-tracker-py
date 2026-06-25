import { useEffect, useState } from 'react';
import { Alert, Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { settingsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { refreshUser } = useAuth();
  const [language, setLanguage] = useState('en');
  const [defaultCurrency, setDefaultCurrency] = useState('USD');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await settingsApi.get();
      setLanguage(data.language);
      setDefaultCurrency(data.default_currency);
    };
    void load();
  }, []);

  const handleSave = async () => {
    await settingsApi.update({ language, default_currency: defaultCurrency });
    await refreshUser();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <Stack spacing={3} maxWidth={480}>
      <Typography variant="h4" fontWeight={700}>
        Settings
      </Typography>
      {saved && <Alert severity="success">Settings saved successfully.</Alert>}
      <TextField select label="Language" value={language} onChange={(e) => setLanguage(e.target.value)}>
        <MenuItem value="en">English</MenuItem>
        <MenuItem value="es">Spanish</MenuItem>
        <MenuItem value="fr">French</MenuItem>
      </TextField>
      <TextField
        label="Default Currency"
        value={defaultCurrency}
        onChange={(e) => setDefaultCurrency(e.target.value.toUpperCase())}
        inputProps={{ maxLength: 3 }}
      />
      <Button variant="contained" onClick={handleSave}>
        Save Settings
      </Button>
    </Stack>
  );
}
