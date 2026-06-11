# EcoFlux Backend 🌿⚡

Backend da plataforma de monitoramento de eletrodomésticos inteligentes (IoT), integrado com **Tuya API** e **Supabase (PostgreSQL)**.

---

## 🗂️ Estrutura de Pastas

```
ecoflux-backend/
├── src/
│   ├── config/
│   │   ├── supabase.js        # Conexão com Supabase
│   │   └── tuya.js            # Cliente autenticado da API Tuya
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── deviceController.js
│   │   ├── recommendationController.js
│   │   └── supportController.js
│   ├── middlewares/
│   │   ├── auth.js            # Validação JWT
│   │   └── errorHandler.js    # Tratamento global de erros
│   ├── models/
│   │   ├── userModel.js
│   │   ├── deviceModel.js
│   │   ├── energyModel.js
│   │   └── supportModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── deviceRoutes.js
│   │   ├── recommendationRoutes.js
│   │   └── supportRoutes.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── dashboardService.js
│   │   ├── recommendationService.js
│   │   └── tuyaService.js
│   ├── utils/
│   │   └── cron.js            # Sync periódico com Tuya
│   ├── app.js                 # Configuração Express
│   └── server.js              # Entrada da aplicação
├── supabase_migration.sql     # Script SQL — rodar no Supabase
├── .env.example
├── vercel.json
└── package.json
```

---

## ⚙️ Como rodar localmente

### 1. Clonar e instalar dependências

```bash
git clone https://github.com/seu-usuario/ecoflux-backend.git
cd ecoflux-backend
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
# Edite o .env com suas credenciais reais
```

### 3. Criar tabelas no Supabase

Acesse o painel do Supabase → **SQL Editor** → cole e execute o conteúdo de `supabase_migration.sql`.

### 4. Rodar o servidor

```bash
# Desenvolvimento (com hot-reload)
npm run dev

# Produção
npm start
```

Acesse: `http://localhost:3000`  
Swagger: `http://localhost:3000/api/docs`

---

## 🌐 Rotas disponíveis

### 🔐 Auth — `/api/auth`

| Método | Rota        | Proteção | Descrição                    |
|--------|-------------|----------|------------------------------|
| POST   | `/register` | Pública  | Cadastra novo usuário        |
| POST   | `/login`    | Pública  | Login, retorna JWT           |
| GET    | `/me`       | JWT      | Dados do usuário autenticado |

### 📊 Dashboard — `/api/dashboard`

| Método | Rota | Proteção | Descrição                                   |
|--------|------|----------|---------------------------------------------|
| GET    | `/`  | JWT      | Consumo total, por dispositivo e histórico  |

### 🔌 Dispositivos — `/api/devices`

| Método | Rota                | Proteção | Descrição                          |
|--------|---------------------|----------|------------------------------------|
| GET    | `/`                 | JWT      | Lista dispositivos do usuário      |
| GET    | `/:id`              | JWT      | Detalhes + status em tempo real    |
| POST   | `/`                 | JWT      | Adiciona dispositivo Tuya          |
| DELETE | `/:id`              | JWT      | Remove dispositivo                 |
| GET    | `/:id/history`      | JWT      | Histórico de consumo               |
| POST   | `/:id/toggle`       | JWT      | Liga / desliga via Tuya            |

### 💡 Recomendações — `/api/recommendations`

| Método | Rota | Proteção | Descrição                               |
|--------|------|----------|-----------------------------------------|
| GET    | `/`  | JWT      | Dicas de economia baseadas no uso       |

### 🎫 Suporte — `/api/support`

| Método | Rota | Proteção | Descrição                  |
|--------|------|----------|----------------------------|
| POST   | `/`  | JWT      | Abre chamado de suporte    |
| GET    | `/`  | JWT      | Lista chamados do usuário  |

---

## 📬 Exemplos de Requisições

### Cadastro
```http
POST /api/auth/register
Content-Type: application/json

{
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "senha123"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "joao@email.com",
  "senha": "senha123"
}
```
**Resposta:**
```json
{
  "message": "Login realizado com sucesso",
  "user": { "id": "uuid...", "nome": "João Silva", "email": "joao@email.com" },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Adicionar dispositivo
```http
POST /api/devices
Authorization: Bearer <token>
Content-Type: application/json

{
  "id_dispositivo_tuya": "bf1234abcd5678ef",
  "nome": "Ar-condicionado Sala"
}
```

### Dashboard
```http
GET /api/dashboard
Authorization: Bearer <token>
```
**Resposta:**
```json
{
  "summary": {
    "total_devices": 3,
    "online_devices": 2,
    "active_devices": 1,
    "total_kwh_30d": 142.5,
    "estimated_cost_brl": 106.87
  },
  "devices": [...],
  "daily_history": [
    { "date": "2025-04-01", "kwh": 4.8 },
    { "date": "2025-04-02", "kwh": 5.2 }
  ]
}
```

### Ligar dispositivo
```http
POST /api/devices/:id/toggle
Authorization: Bearer <token>
Content-Type: application/json

{ "turn_on": true }
```

### Abrir chamado de suporte
```http
POST /api/support
Authorization: Bearer <token>
Content-Type: application/json

{
  "assunto": "Dispositivo não sincroniza",
  "mensagem": "Meu ar-condicionado não aparece no dashboard desde ontem.",
  "categoria": "tecnico"
}
```

---

## 🚀 Deploy na Vercel

```bash
npm install -g vercel
vercel login
vercel --prod
```

Configure as variáveis de ambiente no painel da Vercel:  
**Settings → Environment Variables** → adicione todas do `.env`.

> ⚠️ O cron job (`node-cron`) **não funciona na Vercel** (serverless). Para produção, use o **Supabase Edge Functions** ou um serviço como **Railway** / **Render** que suporte processos contínuos.

---

## 🔑 Obtendo credenciais

### Supabase
1. Crie projeto em [supabase.com](https://supabase.com)
2. Vá em **Settings → API**
3. Copie `URL`, `anon key` e `service_role key`

### Tuya IoT
1. Acesse [iot.tuya.com](https://iot.tuya.com)
2. Crie um projeto em **Cloud → Development**
3. Copie `Client ID` e `Client Secret`
4. Ative as APIs: **Device Control**, **Device Status**, **Industry General**
5. Escolha o endpoint regional correto (Brasil: `openapi.tuyabr.com`)

---

## 🛡️ Segurança implementada

- Senhas com hash **bcrypt** (salt 12)
- Autenticação via **JWT** com expiração configurável
- **Rate limiting** nas rotas públicas (100 req/15min) e de auth (10 req/15min)
- **CORS** restrito ao domínio do frontend
- **RLS** ativado no Supabase (backend usa service role key)
- Variáveis sensíveis isoladas no `.env`
- Tratamento global de erros sem expor stack em produção
