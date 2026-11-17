ALTER TABLE public.menu_items DROP CONSTRAINT menu_items_category_check;
ALTER TABLE public.menu_items ADD CONSTRAINT menu_items_category_check CHECK (category IN ('Bowls','Rice cakes','Sandwiches','Subs','Add-ons'));
ALTER TABLE public.menu_items ADD COLUMN kcal integer, ADD COLUMN protein integer, ADD COLUMN carbs integer, ADD COLUMN fat integer;
UPDATE public.menu_items m SET kcal=v.k, protein=v.p, carbs=v.c, fat=v.f FROM (VALUES
('protein-oats-bowl',552,33,58,22),('protein-fruit-bowl',548,17,63,28),('protein-muesli-bowl',493,23,64,17),('muesli-bowl',466,13,77,13),('overnight-oats',439,14,69,13),('basic-fruit-bowl',184,2,46,1),
('choc-protein-pb-rice-cake',428,19,44,20),('banana-pb-rice-cake',383,12,43,20),('layered-pb-rice-cake',330,11,29,20),
('choc-protein-pb-sandwich',603,36,63,24),('banana-pb-sandwich',566,20,70,25),('triple-layer-pb-sandwich',465,19,47,24)) AS v(id,k,p,c,f) WHERE m.id=v.id;
UPDATE public.menu_items SET sort_order = sort_order + 5 WHERE category = 'Add-ons';
INSERT INTO public.menu_items (id,name,description,price,category,image,options,active,sort_order,kcal,protein,carbs,fat) VALUES
('organic-veg-sub-15','Organic Veg Sub · 15 cm','Seeded multigrain roll loaded with lettuce, tomato, onion, capsicum, olives, jalapeño, pickle and your choice of sauces.',180,'Subs','/__l5e/assets-v1/10279445-6a1c-4437-8010-4972e2a35724/organic-sub.jpg','{}',true,12,269,8,41,8),
('organic-veg-sub-30','Organic Veg Sub · 30 cm','Footlong seeded multigrain roll with lettuce, tomato, onion, capsicum, olives, jalapeño, pickle and your choice of sauces.',320,'Subs','/__l5e/assets-v1/10279445-6a1c-4437-8010-4972e2a35724/organic-sub.jpg','{}',true,13,539,16,82,16),
('organic-paneer-sub-15','Sautéed Paneer Sub · 15 cm','The Organic Sub with sautéed paneer, crisp veggies, olives, jalapeño and your choice of sauces.',220,'Subs','/__l5e/assets-v1/10279445-6a1c-4437-8010-4972e2a35724/organic-sub.jpg','{}',true,14,428,17,43,21),
('organic-paneer-sub-30','Sautéed Paneer Sub · 30 cm','Post-workout feed: footlong with sautéed paneer and the full veg load.',400,'Subs','/__l5e/assets-v1/10279445-6a1c-4437-8010-4972e2a35724/organic-sub.jpg','{}',true,15,857,34,86,42),
('toasted-bread','Toasted bread (2 slices)','',20,'Add-ons','','{}',true,24,150,5,28,2);