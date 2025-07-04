import React, { useState } from 'react';

function SecretForm({ onSubmit, onCancel }) {
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!secret) {
      setError('Veuillez entrer votre code secret.');
      return;
    }
    setError('');
    onSubmit(secret);
  };

  return (
    <form onSubmit={handleSubmit} style={{marginTop: 10}}>
      <label>
        Code secret&nbsp;
        <input
          type="password"
          value={secret}
          onChange={e => setSecret(e.target.value)}
        />
      </label>
      <button type="submit" className="btn btn-primary ms-2">Valider</button>
      <button type="button" className="btn btn-secondary ms-2" onClick={onCancel}>Annuler</button>
      {error && <div style={{color: 'red'}}>{error}</div>}
    </form>
  );
}

export default SecretForm;