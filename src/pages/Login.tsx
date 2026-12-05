import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import { usuarioService } from '../services/usuarioService';
import type { Usuario } from '../models/Usuario';

interface LoginProps {
  onLogin: (usuario: Usuario) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erroEmail, setErroEmail] = useState('');
  const [erroSenha, setErroSenha] = useState('');
  const [erroLogin, setErroLogin] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErroEmail('');
    setErroSenha('');
    setErroLogin('');

    // verifica se os campos foram preenchidos
    let valido = true;
    if (email === '') {
      setErroEmail('Informe o e-mail.');
      valido = false;
    }
    if (senha === '') {
      setErroSenha('Informe a senha.');
      valido = false;
    }
    if (valido === false) {
      return;
    }

    setCarregando(true);
    try {
      const usuario = await usuarioService.login(email, senha);
      if (usuario) {
        onLogin(usuario);
      } else {
        setErroLogin('E-mail ou senha inválidos.');
      }
    } catch {
      setErroLogin('Não foi possível acessar o servidor.');
    }
    setCarregando(false);
  }

  return (
    <div className="row g-0 min-vh-100">
      <div className="col-md-6 login-lateral text-white d-flex flex-column justify-content-center p-5">
        <div className="mx-auto" style={{ maxWidth: '420px' }}>
          <h1 className="fw-bold mb-3">BancaTCC</h1>
          <p className="fs-5 mb-4">
            Agende sua banca de TCC, envie o PDF e acompanhe a avaliação em um só lugar.
          </p>
          <ul className="list-unstyled mb-0">
            <li className="mb-2">Envio versionado do PDF</li>
            <li className="mb-2">Agendamento com checagem de conflitos</li>
            <li>Avaliação e cálculo de resultado</li>
          </ul>
        </div>
      </div>
      <div className="col-md-6 area-principal d-flex align-items-center justify-content-center p-4">
        <div className="login-caixa">
          <Card title="Entrar">
            <p className="text-muted small mb-3">Use seu e-mail institucional</p>
            {erroLogin && <Alert variant="danger">{erroLogin}</Alert>}
            <form onSubmit={entrar} noValidate>
              <Input
                label="E-mail"
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={erroEmail}
              />
              <Input
                label="Senha"
                type="password"
                name="senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                error={erroSenha}
              />
              <div className="d-grid mt-2">
                <Button type="submit" disabled={carregando}>
                  {carregando && <span className="spinner-border spinner-border-sm me-2"></span>}
                  {carregando ? 'Entrando...' : 'Entrar'}
                </Button>
              </div>
            </form>
            <div className="mt-3 text-center">
              <Link to="/cadastro">Criar conta de aluno ou professor</Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
