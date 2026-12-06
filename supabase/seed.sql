-- Source: original app.js. Prices are historical references, NOT approved offers.
insert into public.categories(id,name,position) values
('selecao-hits','Seleção Hits',1),('forro-novo','Forró Novo',2),('arrocha','Arrocha',3),('forro-de-favela','Forró de Favela',4),('piseiro','Piseiro',5),('selecao-pra-tomar-uma','Seleção pra Tomar Uma',6),('funk','Funk',7),('forro-antigo-medio','Forró Antigo (Médio)',8),('romanticas-do-bau','Românticas do Baú',9),('funk-consciente','Funk Consciente',10),('sucessos-atuais-do-forro','Sucessos Atuais do Forró',11),('brega-funk','Brega Funk',12),('pagodao','Pagodão',13),('sertanejo','Sertanejo',14),('axe','Axé',15),('brega-seresta','Brega + Seresta',16),('gospel','Gospel',17),('pe-de-serra','Pé de Serra',18),('bregadeira','Bregadeira',19),('pagode','Pagode',20),('reggae','Reggae',21),('rap','Rap',22),('dance','Dance',23),('forro-nos-teclados','Forró nos Teclados',24),('racha-de-som','Racha de Som',25)
on conflict(id) do nothing;
insert into public.products(id,slug,name,description,type,price_cents,capacity_gb,compatibility) values
('11111111-1111-4111-8111-111111111111','pendrive-16gb','Pendrive 16GB','Pendrive automotivo com repertório organizado por estilo.','physical',6999,16,'Confirme a compatibilidade USB com o seu equipamento.'),
('22222222-2222-4222-8222-222222222222','atualizacao-por-link','Atualização por link','Repertório digital para transferir ao seu pendrive.','digital',2499,null,'Requer dispositivo para baixar e transferir arquivos.'),
('33333333-3333-4333-8333-333333333333','atualizacao-assistida','Atualização por e-mail / presencial','Atendimento para atualização do repertório.','update',2999,null,'Confirme a modalidade com o atendimento.')
on conflict(id) do nothing;
