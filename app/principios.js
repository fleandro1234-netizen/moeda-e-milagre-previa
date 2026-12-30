// A Jornada segue o livro Moeda e Milagre: seis princípios, três etapas em cada um, 365 missões ao todo.
// Cada missão é uma linha: "título: o que fazer". "@7" no fim troca a tela do botão "Abrir" só naquela missão; "@2" é missão sem botão.
const principles=[['Sabedoria','A riqueza começa na mente'],['Organização','Para onde foi o seu dinheiro?'],['Liberdade','Como sair das dívidas?'],['Trabalho','Além do salário'],['Prudência','Prepare-se para o amanhã'],['Generosidade','Aprenda a repartir']]
// [etapa, passagem, texto de abertura, tela do botão, pergunta final, resposta certa, resposta errada, missões]
const stages=[
// Capítulo 1
['O pedido de Salomão','1 Reis 3:5–14','Salomão reconheceu a tarefa que tinha, admitiu o que lhe faltava e pediu discernimento. Comece como ele: descubra o que você ainda precisa saber.',2,'O que Salomão fez antes de pedir?','Reconheceu o que ainda não sabia','Contou quanto ouro tinha',`
Escolha uma conta para resolver: Se pudesse resolver uma única questão de dinheiro hoje, qual seria? Escreva em forma de pergunta. Ela volta na última missão, em Generosidade.
Anote o que já sabe sobre ela: O valor, o prazo, com quem falar. Se não souber o valor, deixe em branco: descobrir é a primeira tarefa.
Anote o que falta descobrir: Que informação você precisa ter para decidir? Onde pode encontrá-la?
Lembre o seu primeiro salário: O que você fez com ele? Alguém explicou como cuidar daquele dinheiro?
Complete a frase da sua casa: "Lá em casa, quando o assunto era dinheiro, a gente sempre..." Escreva sem pensar muito.
Confira se a regra ainda serve: A frase que você completou ajudou sua família em alguma época? Ela ainda faz sentido hoje?
Lembre uma compra que faria de outro jeito: O que você sabe agora que teria feito diferença naquele dia?
Reconheça uma responsabilidade que chegou cedo: Primeiro salário, sustento da casa, contas depois de uma separação. O que você teve de aprender sem ajuda?
Diga o que você ainda não sabe: Escolha um assunto de dinheiro que deixa você em dúvida e escreva o que não entende nele.
Procure uma resposta: Pesquise a sua dúvida em um livro, curso ou instituição como o Banco Central. Resuma em duas linhas.
Pergunte a quem entende: Provérbios 15:22 lembra o valor dos conselheiros. Quem poderia orientar você sem ganhar nada com a sua decisão?
Descubra quem ganha com o conselho: Lembre a última dica de dinheiro que você recebeu. A pessoa recebe algo se você aceitar?
Explique com as suas palavras: Escolha uma oferta ou um vídeo sobre dinheiro. De onde vem o ganho? Em que situação dá para perder?
Imagine uma proposta de emprego melhor: Além do salário, o que falta saber? Pense em horário, transporte e quem cuida da casa.
Escolha o que estudar primeiro: Fatura do cartão, financiamento, renda que varia ou investimento? Escreva o assunto e o dia em que vai começar.`],
['O verdadeiro tesouro','Mateus 6:19–24','Jesus ensina que o coração fica onde está o nosso tesouro. Observe no que você acredita e o que as suas escolhas mostram.',2,'Renda e patrimônio são a mesma coisa?','Não: renda é o que entra, patrimônio é o que você tem menos o que deve','Sim, quem ganha mais sempre tem mais',`
Anote uma frase que você sempre ouviu: Por exemplo: "investimento é coisa de rico" ou "dinheiro não traz felicidade". Qual era a da sua família?
Descubra de quem é essa voz: A frase veio dos pais, da igreja ou de uma fase difícil? Ela ainda decide por você?
Leia 1 Timóteo 6:9–10: Qual é a raiz de males: o dinheiro ou o amor ao dinheiro? O que muda para você?
Troque a pergunta "eu mereço?": Pense em algo que você quer comprar e responda: o que vai me fazer mais bem nesta fase da vida?
Escolha entre dois desejos: Você quer as duas coisas e o dinheiro dá para uma. Qual fica e por quê?
Escreva o que o dinheiro já resolveu: Lembre um alívio que ele trouxe a você ou a alguém. Lembre também algo que ele não resolveu.
Teste a frase "quando eu ganhar bem, começo": O que daria para começar com a renda de hoje, mesmo que fosse pouco?
Separe o que ganha do que tem: Escreva sua renda do mês em uma linha e o que você já juntou em outra. O que você percebe? @5
Some o que é seu: Anote o valor pelo qual venderia hoje cada bem importante. Use o preço de venda, e não o que você pagou.
Desconte o que você deve: Do total dos bens, tire o saldo das dívidas. O resultado é o seu patrimônio líquido. Ele pode ser negativo. @7
Veja quanto está disponível agora: Se uma conta vencesse amanhã, com quanto você poderia pagar sem vender nada? @0
Lembre o último aumento ou dinheiro extra: Para onde ele foi? Alguém decidiu ou ele se misturou aos gastos? @5
Decida o destino do próximo aumento: Que parte iria para o dia a dia e que parte ficaria guardada? Escreva antes de ele chegar.
Compare o que pensa com o que fez: Em duas linhas, escreva "o que eu penso" e "o que fiz da última vez" sobre guardar dinheiro.
Escolha a maior distância: Entre o que você acredita e o que consegue fazer, o que quer aproximar nesta semana?`],
['Calculando o custo','Provérbios 21:5','O provérbio compara os planos de quem é diligente com a pressa. Aprenda as perguntas que cabem antes de qualquer compra.',2,'A prestação cabe no mês. Que conta ainda falta?','Quanto vou pagar no total','Em quantas lojas ela é vendida',`
Calcule o total de uma compra a prazo: Multiplique a parcela pelo número de meses e some a entrada. Compare com o preço à vista.
Meça a diferença: No mesmo exemplo, quanto você paga a mais do que à vista? Esse valor mudaria a sua decisão?
Compare dois prazos: Procure uma oferta com dois parcelamentos. O mais longo tem a parcela menor. E o total?
Peça primeiro o preço à vista: Antes de dizer quanto pode pagar por mês, pergunte o preço à vista e o total de cada plano. Conte o que responderam.
Conheça o CET: O Custo Efetivo Total reúne os juros e as outras despesas de um crédito. Encontre essa sigla em uma oferta ou contrato.
Consertar ou trocar?: Pense em um aparelho da casa. Quanto custa o conserto, com garantia? E um novo, com o frete?
Escreva suas três perguntas: Quanto custa no total? Por quanto tempo? O que acontece se eu atrasar? Guarde-as onde possa ver antes de assinar.
Olhe além da prestação: Trocar de carro ou de celular muda também seguro, consumo e plano. Some um exemplo seu.
Procure um serviço que pode custar menos: Telefone, internet ou seguro. Existe um plano mais barato que atende você? Quanto daria em um ano? @6
Desconfie do ganho garantido: Lembre ou imagine uma oferta de ganho alto e sem risco. Que sinais mostram que é preciso conferir?
Troque o lembrete vago por uma tarefa: Em vez de "ver cartão", escreva "abrir a fatura, conferir as compras e comparar com o saldo". Crie o seu.
Diga o que fará se faltar dinheiro: Quando o lembrete tocar e o dinheiro não bastar, qual é o primeiro passo?
Volte à compra do começo: Aquela que você faria de outro jeito. O que perguntaria antes de fechar o negócio?
Transforme intenção em decisão: "Vou prestar atenção" é intenção. Escreva uma decisão que dê para cumprir dentro da loja.
Descubra quanto entrou no mês passado: Some tudo, até o que veio em dinheiro. Deixe de fora as transferências entre as suas contas. @5`],
// Capítulo 2
['Neemias','Neemias 2:1–18 e 6:15','Neemias orou, planejou, examinou os muros e só depois começou a obra, que levou 52 dias. Siga a mesma ordem para levantar as contas da casa.',6,'Você pagou a fatura do cartão. Como registrar os gastos?','Cada compra uma vez só, sem somar a fatura de novo','As compras e também o total da fatura',`
Anote o seu ponto de partida: Escreva o saldo das contas e o dinheiro na carteira hoje. @0
Separe o que já tem destino: Desse saldo, quanto está guardado para despesas futuras? @0
Adivinhe o gasto do supermercado: Sem olhar nada, escreva quanto acha que gastou no mês passado.
Confira o seu palpite: Some a compra grande, as passadas rápidas e a padaria. Qual foi a diferença?
Pergunte pelas compras dos outros: Mais alguém compra para a casa? Inclua esses gastos e o que foi pago em dinheiro.
Registre as compras de hoje: Todas, até a menor. Se não houve nenhuma, registre as de ontem.
Reúna os documentos do mês: Junte extrato, fatura, recibos e anotações do último mês completo. O que ficou faltando?
Leia o seu contracheque: Ache três informações: o que foi creditado, o que foi descontado e o valor líquido. Sem contracheque, anote o último pagamento. @5
Entenda um desconto: Escolha um item que você não reconhece e descubra o que é. Se conhece todos, explique um deles. @5
Separe a renda que se repete: O que entra todo mês e o que depende de comissão, hora extra ou serviço? @5
Registre os benefícios à parte: Vale-alimentação só paga comida. Quanto do mercado ele cobre e quanto sai do seu bolso? @5
Some a renda da casa: Junte o valor líquido que cada pessoa destina às contas comuns. Não conte duas vezes o que só mudou de conta. @5
Olhe os meses mais fracos: Se sua renda varia, quais foram os menores valores do ano? Se é fixa, há algum mês com mais gastos? @5
Liste as despesas fixas: Quais têm quase o mesmo valor todo mês?
Liste as despesas que variam: Quais mudam conforme o consumo? Anote a menor e a maior de uma delas.
Marque o que é essencial: O que acontece se você deixar de pagar? A resposta mostra o que proteger quando o dinheiro aperta.
Marque o que dá para escolher: Em quais gastos você decide se, quando e quanto? Lembre: uma despesa fixa também pode ser revista.
Pense no que muda de casa para casa: O carro é conforto para uns e ferramenta de trabalho para outros. Qual gasto seu é assim?
Agrupe por finalidade: Moradia, alimentação, transporte, saúde. Qual grupo é o maior?
Anote o que ficou sem pagar: Alguma conta do mês continua em aberto? Ela ainda é um compromisso daquele mês.
Siga o dinheiro do saque: Do último saque, quanto virou gasto e quanto ainda está na carteira?
Encontre as transferências entre contas: Elas não são receita nem despesa. Há alguma misturada no seu registro? @0
Veja se uma compra aparece duas vezes: Compare o extrato com a fatura. Achou alguma repetida? @12
Distribua a fatura pelas categorias: Quanto da última fatura foi mercado, transporte, farmácia? Sem cartão, use as compras da semana. @12
Dê uma linha própria aos juros: Você pagou juros, multa ou tarifa neste mês? Quanto?
Procure uma compra "3 de 10": Ache uma parcela em andamento. Quantas ainda faltam e quanto elas somam? @12
Some as parcelas do próximo mês: Quanto do dinheiro que ainda vai entrar já está comprometido? @8
Veja quando as parcelas diminuem: Em que mês alguma termina? Quanto vai ficar livre? @8
Conte a frequência de um gasto pequeno: Quantas vezes você realmente comprou aquele café ou lanche no mês? Multiplique pelo preço.
Diga o que esse gasto traz a você: Descanso, companhia, pressa? Você daria outro destino a esse dinheiro?
Encontre a cobrança que você manteria: Uma assinatura ou serviço que você escolheria de novo sem hesitar.
Encontre a cobrança que quer renegociar: O que você vai pedir e para quem?
Encontre a cobrança que dispensaria: Se não houver nenhuma, não invente um corte. Se houver, confira a multa antes de cancelar.
Observe um gasto que se repete por esquecimento: Pedir comida porque ninguém tirou o jantar do congelador, por exemplo. Qual é o seu?
Liste as contas que vêm uma vez por ano: Impostos, matrícula, seguro, material escolar, presentes de Natal. @8
Divida uma delas por doze: Escolha a mais pesada. Quanto seria preciso separar por mês? @8
Ajuste a conta ao tempo que falta: Do custo, tire o que já guardou e divida pelo número de recebimentos até o vencimento. @8
Some todas as provisões: Quanto sua casa precisaria separar por mês para não ter surpresa? @8
Marque os vencimentos no calendário: Escreva o dia de cada conta do próximo mês. @8
Marque os dias em que o dinheiro entra: Alguma conta vence antes? Qual? @8
Confira o dia mais apertado: Em que data do mês o saldo fica menor? Quanto falta ou sobra nesse dia? @8
Tente mudar um vencimento: Qual conta poderia vencer depois do seu pagamento, sem custo? Descubra como pedir. @8
Some os compromissos do mês: Despesas pagas, contas em aberto, parcelas e provisões. Escreva um número só. @8
Subtraia da sua renda: Sobrou, empatou ou faltou? Anote o valor exato, sem julgamento. @0
Confira o que ficou fora da lista: Antes de comemorar uma sobra ou lamentar uma falta, falta alguma despesa? @8
Investigue a maior diferença: Em que categoria o gasto ficou mais longe do que você imaginava? Por quê?
Escolha uma mudança: Uma só, para o próximo mês. Escreva quanto ela representa.
Faça a previsão do próximo mês: Quanto espera receber, gastar e separar? Use valores que você já viu acontecer. @8
Escolha qual gasto pode variar: Se chegar uma conta maior, qual despesa vai ceder? Decidir antes ajuda mais do que "vamos economizar". @8
Recupere o que deixou de anotar: Ficou algum dia sem registro? Complete com os comprovantes e siga em frente.
Compare com o primeiro dia: O que você sabe agora sobre a sua casa que não sabia quando começou? @0
Escreva sua primeira decisão: Complete: "Até o dia ___, vou ___. Na próxima reunião, vou conferir ___."`],
['O estado do rebanho','Provérbios 27:23–27','O provérbio vai além de contar as ovelhas: manda saber como elas estão. Reserve um tempo para olhar, todo mês, o que sustenta a sua casa.',8,'O mês fecha no positivo, mas falta dinheiro no dia 10. O que olhar primeiro?','As datas de receber e de pagar','Só o total gasto no mês',`
Descubra quanto do saldo é livre: Do valor que está na conta, tire tudo o que vence até o próximo recebimento. Quanto resta? @0
Avalie o que sustenta a casa: Salário, clientes, aposentadoria. O que pode mudar nos próximos meses? @5
Diga qual é a sua situação: Sobra, empata ou falta? Escreva o que explica esse resultado. @0
Descubra se o problema é valor ou data: Falta dinheiro mesmo depois de tudo entrar ou ele chega depois da conta?
Marque o horário da reunião: Escolha um momento tranquilo, uma vez por mês. Se você mora só, a reunião é com você.
Responda à primeira pergunta da pauta: Quanto entrou, quanto saiu e o que ficou por pagar? @0
Responda à segunda pergunta da pauta: Qual foi a maior diferença em relação ao previsto, e por quê?
Responda à terceira pergunta da pauta: Que compromisso diferente vence no próximo mês?
Responda à quarta pergunta da pauta: O que vai mudar, quem vai cuidar disso e quando vocês vão conferir?
Procure a causa antes de cortar: Em um gasto que subiu, foi algo pontual, como uma visita, ou o preço aumentou mesmo? @6
Comece a conversa pelo que precisa ser resolvido: Troque "seus gastos" por um pedido concreto, como "precisamos de R$ 200 para a matrícula". Escreva a sua frase.
Definam as despesas comuns: Quais contas são da casa e quais são de cada pessoa? Se você mora só, separe o essencial do pessoal. @6
Compare duas formas de dividir: Metade para cada pessoa ou proporcional ao que cada uma ganha? Faça a conta com os valores da sua casa.
Tire um retrato do que é seu: Coloque a data de hoje, some os bens e desconte o saldo das dívidas. Guarde para comparar.
Termine com algo que dê para verificar: Uma tarefa, uma pessoa responsável e um dia. Qual foi a decisão da reunião?`],
['A construção da torre','Lucas 14:28–30','Jesus falava do custo de segui-lo quando citou quem se senta para calcular antes de construir. Por analogia, a conta vem antes da obra.',8,'O material custa R$ 600, você tem R$ 120 e quatro pagamentos até lá. Quanto separar de cada um?','R$ 120','R$ 150',`
Escolha uma obra para planejar: Uma compra, uma viagem, um curso ou uma reforma. Por que ela importa para a sua casa?
Levante o custo inteiro: Além do preço, some entrega, instalação, documentos e manutenção.
Anote o que você já tem: Que parte do dinheiro, do material ou da ajuda já existe?
Divida o que falta: Quantos pagamentos você vai receber até a data? Quanto separar de cada um?
Teste no mês mais apertado: Esse valor cabe também quando a renda é menor ou a conta vem maior?
Mude uma coisa de cada vez: Refaça a conta com outro prazo e depois com um custo menor. Qual versão é possível?
Combine com quem participa: Quem mais será afetado por esse plano? O que essa pessoa acha?
Tome a decisão: Começar, ajustar ou esperar? Escreva a decisão e a data em que vai conferir.`],
// Capítulo 3
['A viúva e o azeite','2 Reis 4:1–7','A viúva pediu ajuda, contou o que devia e disse o que havia em casa. Depois vendeu o azeite, pagou a dívida e viveu do que restou. Se você não deve nada, responda pensando em uma compra futura ou em alguém que queira ajudar.',7,'O que significa dizer que um crédito custa 2%?','Falta saber se é ao mês ou ao ano','Que ele é sempre barato',`
Lembre a última compra com o salário futuro: O que você levou para casa e ainda vai pagar? Quando termina?
Marque a conta que não pode esperar: Até o próximo recebimento, alguma conta põe em risco a comida, a casa, a saúde ou o trabalho?
Dê o primeiro passo na mais urgente: Anote o vencimento, o que está em risco e com quem é preciso falar.
Conte a alguém: A viúva começou pedindo ajuda. A quem você poderia dizer como estão as contas?
Veja o que há em casa: Ela disse "nada" e depois lembrou do azeite. O que você tem que pode vender, usar ou oferecer?
Pense na família depois do pagamento: Se você quitasse uma dívida hoje, com que dinheiro a casa viveria até o próximo salário?
Escreva "em dia" ou "em atraso": Faça isso ao lado de cada compromisso da sua lista.
Procure o crédito que cobre outro crédito: Alguma conta está em dia só porque você usou o cartão ou o limite para pagar?
Calcule o peso das parcelas: Some as prestações, divida pela renda líquida e multiplique por cem. Que parte da renda elas levam?
Veja se o que resta basta: Depois das parcelas, o dinheiro cobre as necessidades da casa? Isso importa mais do que a porcentagem. @8
Lembre quando a conta deixou de fechar: O que mudou primeiro: o que entrava, o que saía ou os dois?
Complete a primeira frase: "Eu precisei ou decidi usar o crédito porque..."
Complete a segunda frase: "Hoje ainda dependo dele porque..." A resposta pode ser diferente da primeira.
Pergunte se alguém ficaria sabendo: Pense em uma compra cara. Você gastaria o mesmo se ninguém visse?
Reconheça a pressa: Uma aposta ou um dinheiro rápido já pareceu solução? O que você faria hoje? Se for difícil parar de apostar, procure uma Unidade Básica de Saúde.
Entenda o que são juros: É o preço de usar o dinheiro de outra pessoa por um tempo. Dê um exemplo seu com valor e prazo.
Calcule os juros de um mês: Multiplique um saldo pela taxa e divida por cem. Quanto dá em reais?
Veja a dívida crescer sozinha: Na calculadora, digite 1.000 e multiplique por 1,10 três vezes. Por que passou de 1.300?
Confira o período da taxa: Ache a taxa de um crédito seu. É ao mês ou ao ano?
Coloque suas dívidas em uma escada: No alto, as de juros mais altos, como cartão e cheque especial. Qual está no primeiro degrau?
Anote a data de referência: Escolha um dia e peça os saldos de todas as dívidas para essa mesma data.
Peça o saldo para quitar hoje: Ele não é o valor contratado menos o que você pagou. Para qual credor você vai pedir primeiro?
Procure um contrato esquecido: O Registrato, do Banco Central, mostra de graça os empréstimos no seu nome. O que apareceu?
Inclua o que o banco não mostra: Aluguel atrasado, carnê, conta da casa, empréstimo de família. Falta algum?
Preencha uma ficha: Escolha uma dívida e anote credor, saldo, taxa, parcela e vencimento.
Escreva "a confirmar" onde falta dado: Espaço em branco parece zero na hora da soma. O que ainda falta confirmar?
Some tudo na mesma data: Quanto seria preciso para encerrar todas as dívidas hoje?
Veja por dentro de uma prestação: Do último pagamento, quanto foi juros e quanto diminuiu a dívida?
Calcule o custo de um mês devendo: Some os juros de todas as dívidas. Quanto você paga só para continuar devendo?
Descubra onde R$ 100 rendem mais: Em qual dívida esse valor evitaria mais juros? Olhe a taxa, e não o tamanho do saldo.
Compare quitar e seguir até o fim: Peça o total até a última parcela e o valor para encerrar agora. Qual é a diferença?
Proteja o essencial: Escreva o valor de comida, moradia, saúde e do que garante o trabalho. Ele vem antes das parcelas. @8
Pare de aumentar a dívida: Qual compra a prazo você vai deixar de fazer enquanto durar o plano?
Calcule quanto cabe por mês: Renda líquida menos as despesas da casa. Esse é o valor para todas as dívidas juntas. @8
Conheça a bola de neve: O dinheiro extra vai para o menor saldo. Qual seria a sua primeira dívida quitada?
Conheça a avalanche: O dinheiro extra vai para a taxa mais alta. Qual dívida receberia primeiro?
Escolha a sua ordem: Uma traz a primeira vitória mais cedo, a outra costuma custar menos. Qual você consegue manter?
Defina o valor extra: Quanto dá para pagar além do exigido, sem faltar para a casa? Se for zero, escreva zero.
Atualize os saldos: Compare com a data de referência. Se uma dívida aumentou, o que aconteceu?
Escreva o seu plano de saída: Quanto cabe por mês, qual dívida vem primeiro e o dia de conferir.`],
['Neemias e os credores','Neemias 5:1–13','Famílias tinham empenhado campos e casas para comprar trigo. Neemias ouviu, repreendeu quem cobrava juros dos irmãos e mandou devolver as terras. Negocie com respeito e com números na mão.',7,'Pediram um depósito adiantado para liberar um empréstimo. O que fazer?','Não pagar e procurar o canal oficial','Pagar logo para não perder a chance',`
Calcule o teto do acordo: Do valor que cabe para dívidas, tire as outras parcelas. O que resta é o máximo para este credor.
Escreva a mensagem ao credor: Diga que quer regularizar, peça o saldo atualizado e informe quanto pode pagar por mês.
Peça tudo por escrito: Entrada, datas, número de parcelas, valor total e condições de quitação. O que ainda falta na sua proposta?
Anote cada conversa: Data, nome de quem atendeu e número do protocolo. Onde você vai guardar isso?
Compare duas propostas: Veja a parcela, o total e se cabe no teto. Se nenhuma couber, peça uma terceira.
Negocie também a data: O vencimento cai antes ou depois do seu pagamento? @8
Pense em trocar uma dívida cara: Um crédito mais barato quitaria uma dívida mais cara? Compare o CET e o total antes.
Prepare o que vem junto com a troca: Quitar a dívida antiga no mesmo dia e diminuir o limite que a causou. Como você faria?
Conheça a portabilidade: Outra instituição pode assumir o seu contrato com juros menores. Qual dívida sua valeria essa pergunta?
Explique o acordo em voz alta: Qual dívida termina? O desconto depende de quê? O que acontece se atrasar?
Confira quem vai receber: Antes de pagar um boleto ou Pix, o nome do beneficiário é o do credor? Descreva como você vai conferir.
Conheça os seus direitos: Quem cobra não pode ameaçar, humilhar nem mentir. A quem você reclamaria na sua cidade?
Consulte o seu nome: A consulta nos canais oficiais dos birôs de crédito é gratuita. Existe algum registro que você não reconhece?
Saiba onde buscar ajuda: Se as dívidas tiram o básico da casa, Procon e Defensoria Pública orientam. Anote o contato mais próximo.
Seja um credor justo: Alguém deve a você? Escreva como cobrar com respeito ou o que poderia renegociar.`],
['O fiador','Provérbios 22:26–27','O provérbio alerta quem garante a dívida de outra pessoa: pode perder até a cama. Pense antes de assinar e prepare a vida para depois das dívidas.',7,'O limite do cartão mostra quanto você pode gastar?','Não, mostra quanto o banco aceita emprestar','Sim, é uma parte da sua renda',`
Compare o limite com o que está livre: Do próximo pagamento, tire as contas e a fatura que já existe. Quanto resta para usar no cartão? @12
Ache as duas datas do cartão: Qual é o dia do fechamento e qual é o do vencimento? Sem cartão, pergunte a alguém como funciona. @12
Anote uma compra no mês certo: Uma compra feita hoje entra em qual fatura? @12
Some todos os cartões: O segundo cartão não traz um segundo salário. Quanto dão as faturas juntas? @12
Veja o custo do pagamento parcial: Na fatura, procure os juros para quem paga só uma parte. O que você descobriu? @12
Faça a conta dos pontos: Você já gastou mais para ganhar milhas ou dinheiro de volta? Quanto gastou e quanto ganhou? @12
Compare um financiamento com calma: Mantenha a mesma entrada e o mesmo prazo e mude só a taxa. O que acontece com o total?
Inclua a opção de esperar: Em uma compra grande, quanto custaria um modelo mais barato ou adiar por um ano?
Pense antes de assinar por alguém: Se a pessoa não pagar, a parcela cabe no orçamento da sua casa? Quem mora com você sabe? @8
Coloque no papel o empréstimo de família: Valor, datas e o que fazer se a renda mudar. Escreva um modelo simples.
Volte ao que levou você ao crédito: Foi data, muitas compras pequenas, conta anual ou emergência? Escreva a prevenção para esse caso.
Dê destino à parcela que vai terminar: Escolha antes que outra compra escolha por você.
Divida esse valor em dois: Uma parte para uma despesa que já tem data, outra para começar uma reserva. Quanto para cada? @8
Reconheça quando não há o que cortar: Se o próximo corte atinge comida, remédio ou transporte, o problema é a renda. É o seu caso? @5
Escreva quanto falta por mês: Se falta, qual é o valor? Se sobra, qual é? Esse número é o ponto de partida do princípio Trabalho. @8`],
// Capítulo 4
['Paulo e as tendas','Atos 18:1–4','Paulo ficou conhecido pelas viagens e pelas cartas, e também sabia fabricar tendas. Descubra o que você sabe fazer e quem precisa disso.',2,'Um serviço paga R$ 140 e você gasta R$ 40 para fazer. Quanto ele acrescenta?','R$ 100','R$ 140',`
Escreva quanto você precisa ganhar a mais: Use a falta do mês ou o valor de um plano seu. @8
Diga se a falta é de um mês ou de todos: Vender um móvel resolve uma vez. O que resolveria a falta que se repete?
Conte as horas que você tem: Quantas horas livres por mês você poderia usar para ganhar mais, sem abandonar o que importa?
Calcule quanto precisa sobrar por hora: Divida o valor de que precisa pelas horas que tem. O número parece possível?
Reconheça o trabalho sem salário: Quem cuida da casa, das crianças ou de alguém doente? Quem faria isso se você assumisse outra atividade?
Teste uma ideia em vez de falar dela: Provérbios 14:23 separa trabalho de conversa. Qual teste pequeno você pode fazer nesta semana?
Explique o que sabe fazer: Imagine que você chegou a uma cidade onde ninguém conhece seu antigo emprego. Como se apresentaria?
Transforme o cargo em tarefas: "Trabalhei em loja" diz pouco. Liste quatro coisas que você faz ou já fez no trabalho.
Diga o que cada tarefa resolve: Conferir um pedido evita uma troca. Escolha uma tarefa sua e complete.
Conte uma situação que você resolveu: O que acontecia antes, o que você fez e o que mudou?
Compare vagas parecidas com a sua: Leia três anúncios e anote as tarefas que se repetem. Quais você já faz?
Veja o que pedem as vagas que pagam melhor: É um conhecimento, uma experiência ou um horário?
Converse com quem faz o que você quer fazer: O que a pessoa precisou aprender? Qual é a parte mais difícil?
Prepare a conversa sobre crescimento: Quais atividades você já faz bem e em que precisa melhorar para a próxima função?
Avalie um curso antes de pagar: Que dificuldade ele resolve? Há exercícios corrigidos? Existe uma opção gratuita?
Some o custo do curso: Parcelas, transporte e material. Em quantos meses um aumento devolveria esse valor?
Liste o que mudou no seu trabalho: Que responsabilidades você assumiu desde o último reajuste?
Ensaie o pedido de aumento: Escreva como começaria a conversa e que exemplo daria. Se não tem chefe, ensaie um reajuste de preço.
Atualize seu currículo ou apresentação: Inclua uma experiência verdadeira que você ainda não tinha descrito.
Avise que você está procurando: Quem conhece a qualidade do seu trabalho e talvez não saiba do seu interesse?`],
['A parábola dos talentos','Mateus 25:14–30','Na época, talento era uma grande soma de dinheiro. O sentido de aptidão nasceu desta parábola, que fala do Reino de Deus. Por analogia, faça render o que foi confiado a você.',2,'Faturamento e lucro são a mesma coisa?','Não, é preciso descontar os gastos e o seu trabalho','Sim, tudo o que entra é ganho',`
Lembre para que pedem a sua ajuda: Consertar, ensinar, organizar, cozinhar? Anote os pedidos que se repetem.
Separe favor de serviço: Quais dessas ajudas outras pessoas pagariam para receber?
Escolha uma oferta bem definida: Um sabor de bolo, uma aula, um conserto. O que o cliente leva para casa?
Pense em quem precisa com frequência: Um comércio do bairro pode pedir toda semana. Quem seria esse cliente?
Veja o que dá para fazer de casa: Com o espaço e os aparelhos que tem, que serviço você entregaria?
Marque o tempo de um teste: Faça uma vez e conte preparo, execução, correção e entrega. Quanto levou?
Ouça antes de oferecer: Peça a alguém que conte a última vez em que teve o problema que você resolve. O que surpreendeu?
Calcule o que gasta para entregar uma vez: Material, transporte, embalagem. Quanto dá? @6
Encontre o seu preço: Some o gasto ao que precisa sobrar por serviço. Quanto teria de cobrar?
Escreva a proposta: O que será feito, quando, onde, por quanto e como combinar uma mudança de data.
Responda ao "está caro": Antes de dar desconto, pergunte o que pesa. Depois refaça a conta: quanto ainda sobraria?
Negocie mudando o serviço: Que parte poderia ficar mais simples para o preço diminuir sem prejuízo?
Conte pedidos, e não elogios: Quantas pessoas perguntaram o preço? Quantas marcaram uma data?
Descubra as regras da atividade: Vender comida, por exemplo, pede consulta à prefeitura e à vigilância sanitária. O que vale para a sua ideia?
Pense antes de comprar equipamento: O que limita as vendas hoje: a produção, a procura ou a entrega?
Separe faturamento de lucro: Das vendas de um mês, real ou inventado, desconte os gastos. O que ficou? @5
Dê um valor ao seu trabalho: Divida o que sobrou pelas horas de compra, preparo, limpeza e entrega. Quanto dá por hora?
Ache o ponto de equilíbrio: Quantas vendas pagam os gastos fixos e o seu trabalho? Só depois disso começa o lucro.
Use a balança justa: Provérbios 11:1 fala do peso exato. Se o produto mudar de tamanho ou qualidade, como você avisaria o cliente?
Separe o dinheiro do negócio: Antes de levar para casa, o que é preciso guardar para a próxima compra de material? @5`],
['O trabalho bem feito','Provérbios 22:29','O provérbio fala de quem é hábil no que faz e, por isso, é chamado a servir reis. Calcule quanto custa ganhar mais e decida o que fazer com o resultado.',2,'O salário novo é R$ 500 maior e os gastos sobem R$ 300. Quanto a casa ganha?','R$ 200','R$ 500',`
Compare dois empregos: O atual e outro que você imagina ou recebeu. Anote salário, transporte e alimentação de cada um.
Conte o tempo inteiro: Some trabalho e trajeto do mês. Quanto você recebe por hora de verdade?
Descubra de onde sairão as horas: Para trabalhar mais, a que horas você sairia e voltaria? Quem estaria esperando?
Some o que o trabalho novo obriga a pagar: Alguém para buscar a criança, refeição fora, outra passagem. Ainda sobra? @6
Leia Eclesiastes 4:6: Um punhado com tranquilidade ou dois com muito trabalho? Onde você está hoje?
Veja o que ficaria para trás: Que compromisso você teria de abandonar para ganhar mais? Ele poderia voltar depois?
Marque prazo para o esforço extra: Se for preciso trabalhar mais por um tempo, até quando? Quem vai lembrar você?
Decida o que fazer com R$ 200 a mais: Escreva o destino antes de assumir uma prestação. @8
Prepare-se para o mês fraco: Se a renda extra falhar, o que deixa de ser pago? Quanto guardar do mês bom? @8
Anote o dia em que o extra entra: Quais contas vencem antes dele? @8
Planeje com humildade: Tiago 4:13–15 lembra que não controlamos o amanhã. O que no seu plano depende de outra pessoa?
Escolha uma possibilidade: Vaga melhor, aumento, serviço ou venda. Qual você vai tentar primeiro?
Marque a primeira tentativa: Complete: "Até ___, vou conversar com ___ para oferecer ou mostrar ___."
Avalie o teste: Quanto recebeu, quanto gastou, quanto sobrou e quantas horas usou? Se ainda não houve venda, onde a conversa parou? @5
Conte o que mudou na falta do mês: Diminuir uma falta de R$ 140 para R$ 40 já é avanço. Qual era a sua e qual é agora? @0`],
// Capítulo 5
['José do Egito','Gênesis 41:33–36','José propôs quanto recolher, onde guardar, quem cuidaria e quando usar. Ele se preparou para a escassez durante a abundância. Faça as mesmas perguntas na sua casa.',9,'José recolheu um quinto da colheita. Toda família precisa guardar 20%?','Não, cada casa parte do próprio orçamento','Sim, é uma regra da Bíblia',`
Lembre uma vez em que faltou reserva: O que quebrou ou aconteceu? Como você pagou?
Reconheça a reserva que cumpriu seu papel: Gastar em um conserto o dinheiro guardado não é voltar ao zero. O que ela evitou?
Complete a frase da troca: "Se eu usar esse dinheiro hoje, vou precisar adiar ___ até ___."
Diga o que não pode esperar: Um sapato de trabalho furado vem antes da poupança. Existe algo assim na sua casa? @6
Decida na fartura: Quando entra um dinheiro a mais, o que acontece com ele? O que você gostaria que acontecesse? @5
Responda à primeira pergunta de José: Quanto guardar? Escreva um valor que caiba em um mês comum.
Responda à segunda pergunta de José: Onde guardar? O lugar permite tirar o dinheiro no dia em que você precisar?
Responda à terceira pergunta de José: Quem vai cuidar? Combine quem faz o depósito e quem confere.
Responda à quarta pergunta de José: Quando usar? Escreva o que é emergência para a sua família.
Leia Mateus 6:25–34: Guardar para o amanhã e confiar em Deus combinam? Escreva o que pensa. @2
Teste guardar 20%: Tire um quinto da sua renda. As contas ainda fecham? Se não, qual valor cabe? @8
Descubra a sua porcentagem: Divida o que consegue guardar pela renda e multiplique por cem. Pode ser 2%, e tudo bem.
Escolha o dia do depósito: Coloque a transferência entre os compromissos da semana em que você recebe. @8
Veja o que o valor vira em um ano: Multiplique por doze, sem contar rendimento. O que esse dinheiro pagaria?
Aproveite uma prestação que acaba: Que parte dela pode ir para a reserva e que parte alivia o mês? @7
Entenda as retiradas: Se você guarda e depois tira, qual foi o motivo da última vez?
Separe o previsto do imprevisto: Material escolar tem data, vazamento não. Dê um exemplo seu de cada. @8
Dê um lugar a cada finalidade: O dinheiro da matrícula e o da emergência estão misturados? Como vai separar?
Calcule o mês essencial: Se a renda parasse amanhã, o que continuaria vencendo? Some só isso. @6
Veja por quanto tempo você se manteria: Divida o que tem guardado pelo custo do mês essencial. Deu quantos meses?
Escolha quantos meses quer cobrir: Quem tem renda que varia ou sustenta a casa sem ajuda pode precisar de mais. Quantos são os seus?
Calcule a sua meta: Custo do mês essencial vezes os meses que escolheu. Se outra renda continuar entrando, desconte.
Marque uma primeira parada: A meta inteira demora. Qual valor já resolveria um conserto comum?
Quite a dívida ou guarde?: Compare os juros que você paga com o que o dinheiro renderia. O que faz mais sentido para o próximo valor? @7
Não fique sem nada: Ao pagar uma dívida, quanto é preciso manter à mão até o próximo salário? @7
Encontre o seu degrau: Contas em dia, reserva inicial, dívidas caras, reserva completa, planos. Em qual você está?
Veja o dinheiro perder valor: Compare o preço de um produto de hoje com o de um ano atrás. Quanto subiu? @6
Atualize a reserva pelos preços da casa: O valor que você calculou ainda pagaria um mês de hoje?
Planeje a reposição: Se precisasse usar metade da reserva agora, como e em quanto tempo ela voltaria?
Preencha a sua ficha: Meta, valor que já tem, quanto falta e quanto vai guardar por mês.`],
['A formiga','Provérbios 6:6–8','Sem ninguém mandando, a formiga reúne alimento na época da colheita. Descubra o que o tempo faz com depósitos pequenos e constantes.',2,'Por que os juros compostos crescem mais com o tempo?','Porque os rendimentos também passam a render','Porque a taxa aumenta todo mês',`
Observe o que você já faz sem ninguém mandar: Que hábito bom com dinheiro você mantém? Como ele começou?
Faça a conta de um ano para o outro: Na calculadora, 1.000 vezes 1,10 e, sem apagar, vezes 1,10 de novo. De onde vieram os R$ 10 a mais?
Compare retirar e deixar render: Se você tirasse os juros todo ano, o que mudaria no resultado?
Simule um depósito mensal: Escolha um valor e multiplique pelos meses de cinco anos. Esse é só o que sai do seu bolso, sem rendimento. @9
Pense no custo de esperar: O que impede você de começar hoje com um valor pequeno? E se ficar para daqui a dez anos?
Comece do ponto em que está: Se os últimos anos foram para sustentar a casa ou pagar dívidas, que prazo você tem daqui para a frente?
Imagine o primeiro dia da aposentadoria: Que despesas acabam, quais continuam e quais aparecem?
Calcule o custo dessa rotina: Use preços de hoje. Quanto ela custaria por mês? @8
Consulte o seu histórico no INSS: Os vínculos e contribuições estão certos? Se não contribui, descubra como funciona. @5
Liste as rendas que continuariam: INSS, plano da empresa, aluguel. Quanto falta para a rotina que você imaginou? @5
Prepare-se para um intervalo: Se o salário acabar antes de o benefício começar, quem paga as contas?
Inverta a conta: Em vez da meta ideal, quanto cabe guardar hoje para o futuro? Qual despesa você gostaria que ele cobrisse? @8
Escolha um depósito e uma data: Mesmo pequeno. Complete: "Meu primeiro depósito será de ___ no dia ___." @9
Desconfie do atalho: Um prazo curto não justifica uma promessa que você não entende. Que oferta já tentou você assim?
Marque a revisão anual: Em que mês você vai refazer as contas do futuro? O que vai olhar primeiro? @8`],
['Reparta entre sete ou oito','Eclesiastes 11:1–6','O texto aconselha repartir porque ninguém sabe o que virá. Aprenda as perguntas que protegem o seu dinheiro antes de investir. Aqui ninguém indica produto: você aprende a comparar.',2,'Prometeram ganho alto, garantido e com pressa. O que fazer?','Parar e conferir a instituição por conta própria','Aproveitar antes que acabe',`
Dê uma tarefa ao dinheiro: Antes do nome do investimento, escreva para que ele serve e quando você vai precisar dele. @9
Separe por prazo: Que dinheiro é para emergência, para uma data marcada e para muitos anos? @8
Entenda liquidez: É a facilidade de ter o dinheiro na mão quando precisar, sem perda relevante. Por que ela importa na emergência?
Pergunte pela carência: A partir de quando dá para pedir o dinheiro de volta? Procure a resposta em uma aplicação real.
Pergunte pelo vencimento: Em que data termina o contrato? O que acontece se você precisar sair antes?
Pergunte pelo dia do resgate: Se pedir na sexta à noite, quando o dinheiro cai na conta?
Conheça o risco de crédito: Quem recebeu o seu dinheiro pode não pagar. Quem seria essa instituição em uma aplicação que você conhece?
Conheça o risco de mercado: O preço pode cair justo quando você precisa vender. Para qual objetivo seu isso seria grave?
Imagine R$ 1.000 virando R$ 800: Se fosse no dia de pagar uma conta marcada, de onde viriam os R$ 200?
Olhe quem está por trás: Duas aplicações em lugares diferentes podem depender do mesmo banco. Como você descobriria?
Entenda diversificar: Repartir diminui a dependência de um só resultado e não elimina a perda. Escreva um exemplo do dia a dia.
Compare três formas de render: Taxa combinada, taxa que acompanha um indicador ou as duas juntas. Qual parece mais fácil de entender?
Descubra o que é a Selic: É a taxa básica de juros do Brasil. Procure o valor de hoje e a data.
Olhe para a poupança com atenção: Ela rende na data de aniversário do depósito. O que acontece com quem tira o dinheiro um dia antes?
Conheça os títulos públicos: Quem compra empresta dinheiro ao governo. O que você gostaria de saber antes de usar?
Conheça CDB, LCI e LCA: São formas de emprestar dinheiro a um banco. Procure uma oferta e anote prazo e carência.
Descubra o que o FGC cobre: O Fundo Garantidor de Créditos protege algumas aplicações até um limite. Pesquise quais e quanto.
Conheça fundos e ações: No fundo, várias pessoas dividem uma carteira. Na ação, você vira sócio de uma empresa. O que pode dar errado em cada um?
Procure os custos: Imposto e taxa diminuem o que chega a você. Encontre dois custos em uma aplicação real.
Compare o que sobra: Entre duas ofertas, não olhe só a taxa. Quanto cada uma deixa depois do imposto?
Desconte a inflação: Se rendeu 10% e os preços subiram 6%, você ficou 10% mais rico? Explique.
Compre ou alugue no papel: Além da prestação ou do aluguel, que gastos existem em cada opção? O que pesa mais para você? @8
Leia o resumo antes de confirmar: Valor, taxa, vencimento, resgate, imposto. Qual desses você costuma pular?
Guarde o comprovante: Onde estão os registros do que você aplicou ou guardou? Alguém de confiança saberia encontrar?
Pergunte de onde sai o rendimento: Em uma pirâmide, o dinheiro de quem entra paga quem já estava. Como você reconheceria uma?
Prepare a resposta a um convite: Escreva como agradecer e dizer que precisa conferir antes, mesmo quando a indicação vem da igreja ou da família.
Confira uma instituição: Procure o nome no site do Banco Central ou da Comissão de Valores Mobiliários, sem usar o link que enviaram.
Saiba o que fazer em um golpe: Avise o banco na hora, guarde as provas e registre a ocorrência. Qual é o canal oficial do seu banco?
Avise alguém: Conte a uma pessoa próxima dois sinais de golpe que você aprendeu. O que ela respondeu?
Preencha a ficha antes de aplicar: Objetivo, data de uso, quem emite, prazo, custos e o que pode dar errado. @9`],
// Capítulo 6
['Os celeiros','Lucas 12:16–21','José guardou para alimentar um povo. O homem da parábola guardou só para si. Pergunte para que serve o que você constrói.',2,'O que diferencia José do homem dos celeiros?','O destino do que foi guardado','O tamanho do celeiro',`
Diga para que você quer ter dinheiro: Com as contas em dia e uma reserva pronta, para que gostaria de ganhar mais?
Leia 1 Timóteo 6:17–19: O que Paulo pede a quem tem bens? Que parte fala com você?
Encontre o limite do que faria por dinheiro: Você avisaria um cliente sobre um custo escondido, mesmo podendo perder a venda?
Pergunte quem pagou o preço: Em uma decisão recente, quem recebeu o benefício e quem ficou com o custo?
Reveja um esforço que virou costume: Existe um trabalho extra que ia durar pouco e continuou? Quem decidiu? @5
Pense no que é suficiente: O que você já tem hoje que antes parecia distante?
Faça três perguntas antes de subir o padrão: O que essa compra resolve? Quanto acrescenta por mês? Eu faria se ninguém soubesse? @8
Leia Filipenses 4:11–13: Paulo aprendeu a viver contente na fartura e na falta. O que você está aprendendo?
Aproveite algo que já cabe: O que vocês adiam para quando ganharem mais e já poderiam fazer dentro do orçamento? @8
Marque o que você já reparte: O remédio da mãe, a passagem de alguém, a compra dividida. Procure essas ajudas nos seus gastos. @6`],
['O bom samaritano','Lucas 10:30–37','O samaritano parou, cuidou, levou a uma hospedaria e pensou no dia seguinte. Aprenda a ajudar sem se perder e a dizer não sem abandonar.',2,'Antes de emprestar dinheiro, qual pergunta ajuda mais?','Se ele nunca voltar, consigo pagar as minhas contas?','A pessoa vai ficar feliz comigo?',`
Observe quem está perto: Existe alguém passando por uma necessidade que você já percebeu e ainda não perguntou?
Pergunte o que está faltando: Uma casa que já ganhou arroz talvez precise de gás. A quem você pode perguntar hoje?
Pense no amanhã da pessoa: Depois da sua ajuda, quem continua o cuidado? Com quem você pode dividir?
Deixe uma beirada do campo: Em Levítico 19, parte da colheita já ficava para quem precisava. Que valor ou item pode entrar na sua lista antes das compras? @8
Reparta pela necessidade: Se três pessoas precisam de valores diferentes, dividir igual resolve? Dê um exemplo.
Reconheça quando é a sua vez de receber: Se hoje falta algo, escreva com clareza o que é e quanto. Se não falta, lembre quando alguém ajudou você.
Peça sem prometer o que não pode: Como você pediria uma parte da conta de luz, por exemplo? Escreva a frase.
Liste o que você tem além de dinheiro: Tempo, ferramenta, conhecimento, contato, cozinha. O que pode oferecer?
Ofereça uma habilidade: Ensaiar uma entrevista, ajudar em uma lição, acompanhar uma consulta. Escolha uma e diga para quem.
Cuide do seu limite: Em qual semana ou situação você precisa dizer que não consegue ajudar? Tudo bem escrever isso.
Pense antes de emprestar o cartão: Se a pessoa não pagar, quanto falta no seu mês? @12
Imagine que o dinheiro nunca volte: Você ainda pagaria as suas contas? E a relação de vocês, como ficaria?
Dê uma parte em vez de emprestar tudo: Quanto você poderia oferecer como presente, sem esperar de volta? @8
Escreva o combinado de um empréstimo: Valor, datas e o que fazer se ficar difícil. Melhor antes da transferência.
Recuse sem abandonar: Complete: "Não posso ser fiador, mas posso ___."
Defina até quando: Se o pedido se repete, o que mudou desde a última vez? O que você está disposto a fazer?
Confira se a ajuda ajudou: Pergunte, com delicadeza, se resolveu e o que seria mais útil na próxima vez.
Guarde a história do outro: Jesus fala de ajudar sem se mostrar, em Mateus 6:1–4. O que você deixaria de contar ou de publicar?
Verifique para onde vai a doação: Quem responde pela instituição? Onde estão os resultados? O nome de quem recebe confere?
Preste contas do que é dos outros: Se você organiza uma coleta, faça um resumo: quanto entrou, para onde foi e quanto sobrou. Se não, como gostaria de receber esse resumo?`],
['As moedas da viúva','Marcos 12:41–44','Jesus reparou em duas moedas porque sabia o que elas custavam a quem deu. Decida com liberdade quanto repartir e o que deseja deixar.',2,'O que o valor das duas moedas não mostrava?','Quanto elas custavam para quem deu','Que eram as maiores moedas da época',`
Leia 2 Coríntios 9:6–8: Paulo fala de decidir de coração, com liberdade e alegria. Como você decide hoje?
Registre o que você já entrega: Anote dízimo, ofertas e doações que pratica, de acordo com a sua convicção. @6
Converse antes de assumir um novo compromisso: Quem divide a renda com você concorda com o valor? Se decide só, o que pesa na sua escolha? @8
Veja o que a doação muda no mês: Um valor de R$ 50 cabe, aperta ou tira do essencial? @8
Nunca dê o dinheiro da comida: Alguém já pressionou você a dar o que faria falta? O que responderia hoje?
Dê sem calcular retorno: Se nunca recebesse nada de volta, você ainda faria essa contribuição?
Escolha quem ou o que apoiar: Uma pessoa, uma família ou uma causa. Por que essa?
Confirme a necessidade: Como você vai saber o que falta de verdade?
Escreva o seu plano de generosidade: O que vai oferecer, quanto, quantas vezes e quando vai rever. @8
Faça a ação deste mês: Conte o que você fez e como foi. Se não deu, marque uma nova data.
Complete a frase do legado: "Lá em casa, quando alguém precisava de ajuda, a gente sempre..." Como alguém da sua casa completaria?
Escolha o que preservar e o que mudar: Lembre a frase da sua casa sobre dinheiro, a da missão em Sabedoria. O que você quer que continue?
Reúna os seus cinco números: Quanto entra, quanto sai, quanto deve, quanto as dívidas custam por mês e quanto guarda. @0
Escolha um princípio para os próximos meses: Sabedoria, organização, liberdade, trabalho, prudência ou generosidade. Qual precisa de mais atenção?
Responda à sua primeira pergunta: Volte à conta que escolheu em Sabedoria. Se ainda não passou por lá, escolha uma agora. Qual é a sua melhor resposta hoje?`]]
