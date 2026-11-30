-- 25 LGAs of Niger State and starting job categories.
-- Plans are added later, once prices are set.
insert into lgas (name, slug) values
  ('Agaie','agaie'), ('Agwara','agwara'), ('Bida','bida'), ('Borgu','borgu'), ('Bosso','bosso'),
  ('Chanchaga','chanchaga'), ('Edati','edati'), ('Gbako','gbako'), ('Gurara','gurara'), ('Katcha','katcha'),
  ('Kontagora','kontagora'), ('Lapai','lapai'), ('Lavun','lavun'), ('Magama','magama'), ('Mariga','mariga'),
  ('Mashegu','mashegu'), ('Mokwa','mokwa'), ('Munya','munya'), ('Paikoro','paikoro'), ('Rafi','rafi'),
  ('Rijau','rijau'), ('Shiroro','shiroro'), ('Suleja','suleja'), ('Tafa','tafa'), ('Wushishi','wushishi');

insert into categories (name, slug) values
  ('Agriculture & Agro-processing','agriculture'), ('Education & Teaching','education'),
  ('Health & Medical','health'), ('Admin & Office','admin'), ('Sales & Customer Service','sales'),
  ('Construction & Engineering','engineering'), ('ICT & Tech','tech'), ('Banking & Finance','finance'),
  ('Hospitality & Retail','hospitality'), ('Driving & Logistics','logistics'),
  ('Mining & Energy','mining-energy'), ('NGO & Development','ngo'), ('Artisans & Skilled Trades','trades');
