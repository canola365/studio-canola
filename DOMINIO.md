# Domínio próprio — studiocanola.com.br

Este branch (`dominio`) deixa o site pronto para o domínio novo. **Não faça
merge na `main` antes de configurar o DNS**, senão o GitHub Pages passa a
redirecionar o endereço antigo para um domínio que ainda não responde.

## 1. Registrar

- Registro.br: https://registro.br
- Domínio: `studiocanola.com.br`
- Precisa de CPF/CNPJ · cerca de R$ 40 por ano

## 2. DNS no Registro.br

| Tipo  | Nome  | Valor                 |
| ----- | ----- | --------------------- |
| A     | `@`   | `185.199.108.153`     |
| A     | `@`   | `185.199.109.153`     |
| A     | `@`   | `185.199.110.153`     |
| A     | `@`   | `185.199.111.153`     |
| CNAME | `www` | `canola365.github.io` |

## 3. Ativar no GitHub

1. Repositório `studio-canola` → **Settings → Pages**.
2. Em **Custom domain**, colocar `studiocanola.com.br` e salvar.
3. Esperar o DNS propagar (minutos a algumas horas).
4. Marcar **Enforce HTTPS**.

## 4. Publicar este branch

Depois que o domínio estiver respondendo:

```bash
git checkout main
git merge dominio
git push
```

O arquivo `CNAME` já está neste branch e será publicado junto.

## 5. Conferir

```bash
curl -I https://studiocanola.com.br
curl -I https://www.studiocanola.com.br
```

O site deve abrir em `https://studiocanola.com.br`, e
`https://canola365.github.io/studio-canola/` deve redirecionar para o domínio
novo.
