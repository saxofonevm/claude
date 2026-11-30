# Dedilhado · Checklist de testes

Faça no **iPhone** e no **Android**. Antes: feche o app e abra duas vezes.

## Os 8 testes principais
1. **Abrir:** aba **Ferramentas** → **Digitação do Sax**. Abre na nota Sol (ou na última que você viu), com o sax e as chaves acesas em dourado?
2. **Escolher a nota:** toque em notas dos três grupos (sem oitava, com oitava, 3 Marias). O nome, a partitura e as chaves mudam certo?
3. **Alternativos:** abra o **Si♭ / Lá♯**, o **Dó**, o **Fá agudo** e o **Fá♯** com oitava. Aparecem as abas e o texto de quando usar?
4. **Setas:** as setas ‹ › passam para a nota vizinha (meio tom)?
5. **Ouvir:** toque em **🔊 Ouvir a nota** no Alto, no Tenor e no Soprano. O som sai certo, mesmo com o celular no silencioso (iPhone)?
6. **Modo passagem:** escolha a **Escala de Dó**, ajuste o andamento e dê play. Conta 1 compasso, e depois o dedilhado troca no tempo, subindo e descendo, mostrando a próxima nota?
7. **Tela acesa:** deixe a passagem tocando sem mexer no celular por 1 minuto. A tela continua acesa?
8. **Modo gravação:** toque em **● Modo gravação** e grave a tela com som. Tocar na tela inicia e pausa a passagem? O vídeo ficou bom para o Reels?

## Outros pontos
- [ ] Ao sair da tela (Início, outra aba), o som para.
- [ ] Mudar o timbre (Alto, Tenor, Soprano) durante a passagem continua tocando no timbre novo.
- [ ] As outras ferramentas (Metrônomo, Afinador, Fatiador, Ouça · Cante · Toque, Notas-alvo) continuam funcionando.

Anote para cada problema: aparelho, versão do sistema, app instalado ou navegador, a nota e o dedilhado em que aconteceu.

## Para mudar um dedilhado no futuro
Os dedilhados ficam em `conteudo/dedilhados.json`. Ao mudar um, marque `"revisado": false` e confira com `node ferramentas/verificar-dedilhados.js`. Com `"publicado": true` e algum dedilhado sem revisão, o verificador avisa.
