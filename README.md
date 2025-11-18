# Projeto Runner + Arduino (PIR)

## Visão geral
Este projeto é um jogo tipo runner onde um quadrado pula obstáculos. Foi integrado a um Arduino com um sensor de movimento (PIR). Quando o sensor detecta movimento, o jogo dispara o pulo automaticamente.

- Jogo em HTML5 Canvas.
- Integração via Web Serial API (navegador) em `arduino.js`.
- Firmware Arduino em `arduino_pir.ino` lê o PIR e envia um sinal pela porta serial.

## Como o jogo funciona (resumo técnico)
- O arquivo `script.js` controla física simples: gravidade, velocidade e colisão.
- O pulo normalmente ocorre quando a tecla Espaço é pressionada.
- Para a integração, foi exposta a função `window.triggerJump()` em `arduino.js`, que imita o pulo do teclado:
  - Define `started = true` (para iniciar o jogo se ainda não começou).
  - Se o personagem está no chão (`player.onGround`), aplica a velocidade vertical de pulo `JUMP`.

## Como a integração com Arduino funciona
1. No navegador, clique no botão "Conectar Arduino". O `arduino.js` solicita a porta serial via Web Serial.
2. Ao conectar, o script passa a ler linhas de texto da porta serial (baud 9600).
3. Sempre que recebe uma linha diferente de `0` (por exemplo `1`), chama `window.triggerJump()` para pular.
4. Ao fechar a página, o script tenta cancelar a leitura e fechar a porta serial.

## Requisitos
- Navegador Chromium (Chrome ou Edge) com suporte à Web Serial.
- Servir a página via `http://localhost` ou HTTPS (a Web Serial não funciona em `file://`).
- Arduino (ex.: Uno, Nano, etc.).
- Sensor PIR (ex.: HC-SR501) e jumpers.

## Ligações do sensor PIR ao Arduino
- PIR VCC → 5V do Arduino.
- PIR GND → GND do Arduino.
- PIR OUT → pino digital 2 do Arduino (configurado no sketch).

Atenção: Muitos PIR mantêm o sinal em HIGH por alguns segundos após detecção. O sketch usa detecção de borda (LOW→HIGH) para evitar múltiplos disparos por um único evento.

## Firmware Arduino
Arquivo: `arduino_pir.ino`
- Configura o pino 2 como entrada.
- Inicia `Serial.begin(9600)`.
- Quando o PIR transita de LOW para HIGH, envia `"1"` + `\n` pela serial.

Passos para gravar o firmware:
1. Abra a IDE do Arduino.
2. Carregue `arduino_pir.ino`.
3. Selecione a placa e a porta corretas (Ferramentas → Placa/Porta).
4. Clique em Carregar.

## Executar o jogo no navegador
1. Abra este projeto em um servidor local (exemplos):
   - Extensão Live Server do VS Code.
   - Qualquer outro servidor estático (Node, Python, etc.).
2. Acesse `http://localhost:<porta>/` e abra `index.html`.
3. Clique em **Conectar Arduino** e selecione a porta do Arduino.
4. Passe a mão na frente do sensor PIR para acionar o pulo.

## Controles
- Teclado: Barra de Espaço para pular (e reiniciar após Game Over).
- Arduino (PIR): Movimento detectado → pulo automático.

## Ajustes úteis
- Pino do PIR: altere `PIR_PIN` em `arduino_pir.ino` se quiser outro pino.
- Baud rate: mantenha 9600 no sketch e em `arduino.js` (já está assim por padrão).
- Sensibilidade/Tempo do PIR: alguns módulos possuem trimpots para sensibilidade e duração do pulso.
- Filtro de ruído: se o sensor disparar demais, você pode:
  - Implementar um cooldown no navegador (ex.: ignorar sinais por X ms após um pulo).
  - Usar um capacitor/filtro físico conforme datasheet do PIR.

## Solução de problemas
- Botão "Conectar Arduino" desabilitado ou mensagem de Web Serial indisponível:
  - Use Chrome/Edge atualizados.
  - Sirva o site via HTTP/HTTPS; `file://` não funciona.
- Porta não aparece ao conectar:
  - Verifique drivers/porta COM no Windows.
  - Feche o Monitor Serial da IDE do Arduino (ele bloqueia a porta).
- Nada acontece ao detectar movimento:
  - Abra o Console do navegador (F12) para ver erros.
  - Confirme que o Arduino está enviando `"1"` (teste com Monitor Serial).
  - Verifique ligações do PIR (VCC/GND/OUT).
- Pulos múltiplos por uma única detecção:
  - É normal o PIR manter HIGH alguns segundos. O sketch já manda apenas na borda de subida, mas o ambiente pode gerar novos eventos; adicione um cooldown no lado do navegador se necessário.

## Arquivos relevantes
- `index.html`: estrutura da página e botão "Conectar Arduino".
- `script.js`: lógica do jogo (Canvas, física, pulo com Espaço).
- `arduino.js`: integração via Web Serial e `window.triggerJump()`.
- `arduino_pir.ino`: firmware do Arduino para ler o PIR e enviar eventos pela serial.

## Segurança e permissões
- A Web Serial solicita permissão do usuário para acessar a porta.
- A permissão é por site/porta e pode ser revogada nas configurações do navegador.

## Próximos passos (opcional)
- Permitir que movimento também reinicie o jogo após Game Over.
- Implementar cooldown configurável no navegador.
- Exibir status de conexão/porta e logs de linha recebida na UI.
