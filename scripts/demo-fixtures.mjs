// Conteúdo inteiramente fictício para demonstração local e capturas do portfólio.
// Nomes, equipamentos, solicitações e valores não representam atendimentos reais.
export const demoFixtures = {
  units: [
    "Sede Fortaleza",
    "Hub Recife",
    "Escritório São Paulo",
    "Operação Remota",
  ],
  areas: [
    "Tecnologia",
    "Financeiro",
    "Pessoas e Cultura",
    "Comercial",
    "Operações",
    "Facilities",
  ],
  technicians: [
    {
      key: "sofia",
      name: "Sofia Martins",
      username: "demo_sofia",
      permissions: ["it"],
    },
    {
      key: "caio",
      name: "Caio Nogueira",
      username: "demo_caio",
      permissions: ["maintenance"],
    },
    {
      key: "lia",
      name: "Lia Azevedo",
      username: "demo_lia",
      permissions: ["it", "maintenance"],
    },
  ],
  items: [
    { key: "adaptador-usb-c", name: "Adaptador USB-C para vídeo", price: 180 },
    { key: "memoria-16gb", name: "Memória para notebook · 16 GB", price: 260 },
    { key: "cabo-rede", name: "Cabo de rede · 3 metros", price: 35 },
    { key: "filtro-linha", name: "Filtro de linha · 6 tomadas", price: 75 },
    { key: "painel-led", name: "Painel de iluminação LED", price: 110 },
    { key: "filtro-ar", name: "Filtro para climatização", price: 95 },
  ],
  services: [
    { key: "suporte-remoto", name: "Suporte remoto", price: 90 },
    { key: "configuracao", name: "Configuração de ambiente", price: 135 },
    { key: "diagnostico", name: "Diagnóstico técnico", price: 160 },
    { key: "manutencao", name: "Manutenção preventiva e corretiva", price: 220 },
  ],
  ticketTemplates: [
    {
      key: "acesso-remoto",
      type: "it",
      subject: "Acesso remoto à rede corporativa",
      areaIndex: 0,
      equipment: "Notebook corporativo",
      equipmentBrand: "Linha corporativa",
      equipmentModel: "NB-14",
      requesterName: "Marina Duarte",
      role: "Analista de sistemas",
      message:
        "A conexão remota encerra antes de abrir o ambiente de trabalho. Preciso acessar os serviços internos para continuar as atividades da equipe.",
      reply:
        "Recebemos a solicitação e estamos verificando o perfil de conexão. Combinamos um atendimento remoto para validar o acesso com você.",
      resolution:
        "Perfil de conexão atualizado e acesso validado com a solicitante. Os serviços internos voltaram a responder normalmente.",
      criticality: "urgente",
      serviceKey: "suporte-remoto",
    },
    {
      key: "notebook-lento",
      type: "it",
      subject: "Notebook lento durante as rotinas financeiras",
      areaIndex: 1,
      equipment: "Notebook corporativo",
      equipmentBrand: "Linha corporativa",
      equipmentModel: "NB-15",
      requesterName: "Pedro Valença",
      role: "Analista financeiro",
      message:
        "O notebook apresenta lentidão ao abrir planilhas e o sistema financeiro ao mesmo tempo. Gostaria de uma avaliação para melhorar o desempenho.",
      reply:
        "Vamos analisar o uso de memória e os aplicativos em segundo plano. O atendimento será feito no intervalo combinado com a área.",
      resolution:
        "Memória ampliada e inicialização otimizada. A abertura das planilhas e o uso simultâneo do sistema foram testados com o solicitante.",
      criticality: "medio",
      itemKey: "memoria-16gb",
      serviceKey: "diagnostico",
    },
    {
      key: "painel-operacional",
      type: "it",
      subject: "Painel operacional indisponível",
      areaIndex: 4,
      equipment: "Aplicação interna",
      equipmentBrand: "Ambiente de demonstração",
      equipmentModel: "Painel de operações",
      requesterName: "Bianca Moreira",
      role: "Coordenadora de operações",
      message:
        "O painel não carrega para a equipe e a atualização da fila está interrompida. Os demais sistemas estão funcionando normalmente.",
      reply:
        "O atendimento foi priorizado. Estamos verificando o serviço responsável pelo painel e acompanhando a retomada com a coordenação.",
      resolution:
        "Serviço do painel restabelecido e fila sincronizada. A equipe confirmou o acesso e a atualização dos registros.",
      criticality: "critica",
      serviceKey: "diagnostico",
    },
    {
      key: "posto-novo-colaborador",
      type: "it",
      subject: "Preparação de estação para novo integrante",
      areaIndex: 2,
      equipment: "Estação de trabalho",
      equipmentBrand: "Linha corporativa",
      equipmentModel: "Desktop compacto",
      requesterName: "Helena Tavares",
      role: "Analista de pessoas",
      message:
        "Precisamos preparar uma estação para a próxima integração. A lista de aplicativos e as aprovações de acesso já estão disponíveis para conferência.",
      reply:
        "A estação está em preparação. Vamos instalar os aplicativos aprovados e conferir os periféricos antes da entrega.",
      resolution:
        "Estação configurada, periféricos testados e acessos aprovados habilitados. O equipamento está pronto para a integração.",
      criticality: "baixo",
      serviceKey: "configuracao",
    },
    {
      key: "monitor-sem-imagem",
      type: "it",
      subject: "Segundo monitor sem imagem",
      areaIndex: 3,
      equipment: "Monitor externo",
      equipmentBrand: "Linha corporativa",
      equipmentModel: "Monitor 24 polegadas",
      requesterName: "Lucas Farias",
      role: "Executivo comercial",
      message:
        "O segundo monitor deixou de exibir imagem após a troca de mesa. A tela do notebook continua funcionando.",
      reply:
        "Vamos verificar o adaptador e a configuração de vídeo. Reservamos um componente de reposição para o teste no local.",
      resolution:
        "Adaptador de vídeo substituído e modo de tela estendida configurado. As duas telas foram testadas com o solicitante.",
      criticality: "medio",
      itemKey: "adaptador-usb-c",
      serviceKey: "diagnostico",
    },
    {
      key: "agenda-compartilhada",
      type: "it",
      subject: "Sincronização da agenda compartilhada",
      areaIndex: 2,
      equipment: "Aplicativo de produtividade",
      equipmentBrand: "Ambiente de demonstração",
      equipmentModel: "Agenda corporativa",
      requesterName: "Clara Menezes",
      role: "Assistente de pessoas",
      message:
        "As alterações da agenda de entrevistas aparecem no navegador, mas não no aplicativo. Preciso manter os dois ambientes sincronizados.",
      reply:
        "Estamos verificando o perfil do aplicativo e as permissões da agenda. A agenda pelo navegador segue disponível durante o atendimento.",
      resolution:
        "Perfil de sincronização reconfigurado. Uma alteração de teste foi confirmada no navegador e no aplicativo.",
      criticality: "medio",
      serviceKey: "suporte-remoto",
    },
    {
      key: "rede-sala-reuniao",
      type: "it",
      subject: "Conexão instável na sala de reuniões",
      areaIndex: 4,
      equipment: "Ponto de rede",
      equipmentBrand: "Infraestrutura interna",
      equipmentModel: "Sala Horizonte",
      requesterName: "Rafael Sampaio",
      role: "Analista de operações",
      message:
        "A conexão da estação da sala apresenta pequenas interrupções durante as reuniões. O problema ocorre somente nesse ponto.",
      reply:
        "Vamos testar o cabeamento e a porta de rede no intervalo entre as reservas da sala. A equipe será avisada ao concluir a verificação.",
      resolution:
        "Cabo de rede substituído e ponto validado. A conexão permaneceu estável durante a chamada de teste.",
      criticality: "medio",
      itemKey: "cabo-rede",
      serviceKey: "diagnostico",
    },
    {
      key: "audio-videoconferencia",
      type: "it",
      subject: "Ajuste de áudio para videoconferência",
      areaIndex: 3,
      equipment: "Kit de videoconferência",
      equipmentBrand: "Linha corporativa",
      equipmentModel: "Sala Conexão",
      requesterName: "Ana Veras",
      role: "Coordenadora comercial",
      message:
        "O microfone da sala não aparece no aplicativo de reuniões. Temos uma apresentação agendada e precisamos validar o áudio antes do início.",
      reply:
        "Estamos conferindo a conexão do kit e as permissões de microfone. Faremos uma chamada de teste com a equipe antes da apresentação.",
      resolution:
        "Dispositivo de áudio selecionado e permissões ajustadas. Microfone e alto-falantes validados na chamada de teste.",
      criticality: "urgente",
      serviceKey: "configuracao",
    },
    {
      key: "pasta-compartilhada",
      type: "it",
      subject: "Liberação de pasta compartilhada da equipe",
      areaIndex: 1,
      equipment: "Recurso de rede",
      equipmentBrand: "Ambiente de demonstração",
      equipmentModel: "Pasta Financeiro",
      requesterName: "Daniel Paiva",
      role: "Assistente financeiro",
      message:
        "Solicito acesso à pasta de conferência de documentos. A liderança já aprovou a inclusão no grupo da equipe.",
      reply:
        "Vamos conferir a aprovação e aplicar o perfil de acesso correspondente. Avisaremos quando a pasta estiver disponível.",
      resolution:
        "Permissão aprovada aplicada ao grupo correto. O solicitante confirmou o acesso aos documentos necessários.",
      criticality: "baixo",
      serviceKey: "configuracao",
    },
    {
      key: "fila-impressao",
      type: "it",
      subject: "Documentos retidos na fila de impressão",
      areaIndex: 1,
      equipment: "Impressora de rede",
      equipmentBrand: "Linha corporativa",
      equipmentModel: "Multifuncional A4",
      requesterName: "Camila Leal",
      role: "Analista de controladoria",
      message:
        "A impressora está ligada, mas os documentos permanecem na fila. Já conferimos o papel e não há alerta no equipamento.",
      reply:
        "Estamos verificando a fila e a comunicação com a impressora. Vamos preservar os documentos pendentes durante a análise.",
      resolution:
        "Fila de impressão normalizada e conexão reconfigurada. A página de teste e o documento da solicitante foram impressos corretamente.",
      criticality: "medio",
      serviceKey: "suporte-remoto",
    },
    {
      key: "ambiente-desenvolvimento",
      type: "it",
      subject: "Configuração do ambiente de desenvolvimento",
      areaIndex: 0,
      equipment: "Notebook de desenvolvimento",
      equipmentBrand: "Linha corporativa",
      equipmentModel: "NB-16",
      requesterName: "Gustavo Reis",
      role: "Desenvolvedor de software",
      message:
        "Preciso configurar as ferramentas aprovadas no notebook de substituição. O equipamento já foi entregue e está disponível para o atendimento.",
      reply:
        "Vamos instalar as ferramentas do perfil de desenvolvimento e conferir as configurações com você antes da entrega.",
      resolution:
        "Ferramentas instaladas e ambiente validado com uma aplicação de demonstração. O notebook está pronto para uso.",
      criticality: "baixo",
      serviceKey: "configuracao",
    },
    {
      key: "rotina-copia",
      type: "it",
      subject: "Verificação da rotina de cópia de arquivos",
      areaIndex: 0,
      equipment: "Serviço de cópia de arquivos",
      equipmentBrand: "Ambiente de demonstração",
      equipmentModel: "Rotina de documentos internos",
      requesterName: "Isabela Melo",
      role: "Analista de infraestrutura",
      message:
        "A rotina agendada exibiu um aviso na última execução. Os arquivos de origem estão acessíveis e solicito a conferência antes do próximo ciclo.",
      reply:
        "Estamos revisando o histórico da rotina e a disponibilidade do destino. Faremos uma nova execução acompanhada para verificar o resultado.",
      resolution:
        "Destino de armazenamento regularizado e rotina concluída. A recuperação de um arquivo de demonstração foi validada.",
      criticality: "urgente",
      serviceKey: "diagnostico",
    },
    {
      key: "climatizacao-sala",
      type: "maintenance",
      subject: "Climatização irregular na sala de treinamento",
      areaIndex: 5,
      equipment: "Ar-condicionado",
      equipmentBrand: "Linha predial",
      equipmentModel: "Split 24.000 BTU",
      requesterName: "Bruno Lacerda",
      role: "Assistente de facilities",
      message:
        "A sala de treinamento está demorando para atingir a temperatura configurada. Há atividades previstas para o próximo período.",
      reply:
        "Vamos inspecionar os filtros e o fluxo de ar antes da próxima reserva. A equipe de facilities está acompanhando o agendamento.",
      resolution:
        "Filtro substituído e unidade higienizada. O funcionamento foi verificado e a sala foi liberada para uso.",
      criticality: "urgente",
      itemKey: "filtro-ar",
      serviceKey: "manutencao",
    },
    {
      key: "iluminacao-estacao",
      type: "maintenance",
      subject: "Ajuste de iluminação na área de trabalho",
      areaIndex: 2,
      equipment: "Luminária de teto",
      equipmentBrand: "Linha predial",
      equipmentModel: "Painel LED",
      requesterName: "Letícia Barros",
      role: "Analista de desenvolvimento humano",
      message:
        "Uma das luminárias está com intensidade menor que as demais. Podemos agendar a substituição para deixar a iluminação uniforme.",
      reply:
        "A substituição foi programada para um período de menor circulação. Vamos conferir as luminárias próximas no mesmo atendimento.",
      resolution:
        "Painel LED substituído e iluminação conferida. A área voltou a apresentar iluminação uniforme.",
      criticality: "baixo",
      itemKey: "painel-led",
      serviceKey: "manutencao",
    },
    {
      key: "alimentacao-estacao",
      type: "maintenance",
      subject: "Verificação da alimentação de uma estação",
      areaIndex: 4,
      equipment: "Filtro de linha",
      equipmentBrand: "Linha predial",
      equipmentModel: "6 tomadas",
      requesterName: "André Bastos",
      role: "Supervisor de operações",
      message:
        "O filtro de linha da estação interrompe a alimentação quando o cabo se movimenta. A estação foi reservada até a avaliação da manutenção.",
      reply:
        "A equipe vai verificar o conjunto e substituir o componente necessário. A estação permanecerá reservada até a conclusão dos testes.",
      resolution:
        "Filtro de linha substituído e organização dos cabos ajustada. A alimentação foi testada e a estação liberada.",
      criticality: "urgente",
      itemKey: "filtro-linha",
      serviceKey: "manutencao",
    },
    {
      key: "fechamento-porta",
      type: "maintenance",
      subject: "Regulagem da porta da sala de apoio",
      areaIndex: 5,
      equipment: "Porta interna",
      equipmentBrand: "Linha predial",
      equipmentModel: "Sala de apoio",
      requesterName: "Fernanda Diniz",
      role: "Analista administrativa",
      message:
        "A porta da sala de apoio precisa de mais força para fechar. Gostaria de agendar a regulagem para facilitar o uso diário.",
      reply:
        "Vamos verificar as dobradiças e o alinhamento da porta. O serviço será realizado fora do horário de maior utilização.",
      resolution:
        "Dobradiças ajustadas e fechamento regulado. A porta foi testada e voltou a fechar normalmente.",
      criticality: "baixo",
      serviceKey: "manutencao",
    },
    {
      key: "suporte-projecao",
      type: "maintenance",
      subject: "Alinhamento da tela de projeção",
      areaIndex: 3,
      equipment: "Tela de projeção",
      equipmentBrand: "Linha predial",
      equipmentModel: "Tela retrátil",
      requesterName: "Thiago Seixas",
      role: "Analista comercial",
      message:
        "A tela da sala de apresentações ficou desalinhada e precisa de regulagem. O projetor está funcionando normalmente.",
      reply:
        "Vamos conferir a fixação e o mecanismo da tela. O atendimento foi alinhado com o calendário de reservas da sala.",
      resolution:
        "Fixação conferida e mecanismo regulado. A tela foi alinhada e testada em uma apresentação de demonstração.",
      criticality: "medio",
      serviceKey: "manutencao",
    },
    {
      key: "revisao-mobiliario",
      type: "maintenance",
      subject: "Revisão do mobiliário da área colaborativa",
      areaIndex: 5,
      equipment: "Mesa de trabalho",
      equipmentBrand: "Linha de escritório",
      equipmentModel: "Mesa colaborativa",
      requesterName: "Júlia Fontes",
      role: "Assistente administrativa",
      message:
        "Uma das mesas da área colaborativa apresenta uma pequena folga. Podemos incluir o ajuste na próxima visita de manutenção.",
      reply:
        "O ajuste foi incluído na programação da equipe. Também vamos conferir os demais pontos de fixação da mesa.",
      resolution:
        "Fixações ajustadas e nivelamento conferido. O mobiliário foi revisado e está disponível para uso.",
      criticality: "baixo",
      serviceKey: "manutencao",
    },
  ],
  complaints: [
    {
      subject: "Organização das reservas de salas",
      content:
        "Algumas reservas ficam no calendário mesmo quando a reunião é cancelada. Uma orientação para liberar os horários ajudaria outras equipes a encontrar salas disponíveis.",
      reply:
        "Obrigado pela sugestão. Vamos reforçar a orientação de cancelar reservas não utilizadas e revisar o fluxo com as equipes responsáveis.",
    },
    {
      subject: "Avisos sobre manutenção programada",
      content:
        "Seria útil receber os avisos de manutenção das áreas comuns com mais antecedência, para conseguirmos organizar as atividades sem mudanças de última hora.",
      reply:
        "A sugestão foi encaminhada à equipe de facilities. A programação passará a incluir um aviso antecipado e uma confirmação próxima ao atendimento.",
    },
    {
      subject: "Convivência na área compartilhada",
      content:
        "Durante chamadas simultâneas, o volume de conversa dificulta a concentração na área compartilhada. Podemos divulgar os espaços disponíveis para reuniões e ligações mais longas?",
      reply:
        "Vamos divulgar os espaços para chamadas e reforçar os combinados de convivência. O objetivo é melhorar o conforto de todos no ambiente compartilhado.",
    },
    {
      subject: "Clareza nas etapas de uma solicitação",
      content:
        "Na integração, fiquei em dúvida sobre quais solicitações precisam de aprovação da liderança. Um guia curto com exemplos facilitaria a abertura dos primeiros chamados.",
      reply:
        "Recebemos a sugestão e estamos preparando um guia com as etapas e aprovações mais comuns. O material será incluído nas orientações de integração.",
    },
  ],
};
