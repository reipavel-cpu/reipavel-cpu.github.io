(()=>{
const tools=[
['offset','Смещение трубы|Pipe offset',0,1,'Смещение осей|Axis offset','мм',300,'Угол отвода|Bend angle','°',45,'Длина по оси|Centreline length','мм','Проекция|Projection','мм','L = H / sin α   ·   X = H / tan α','Между точками пересечения осей двух одинаковых отводов. Для длины заготовки вычтите монтажные размеры обоих фитингов.|Between centreline intersections of two matching bends. Deduct both fitting takeouts for the cut length.',(h,a)=>[h/Math.sin(a*Math.PI/180),a===90?0:h/Math.tan(a*Math.PI/180)]],
['slope','Перепад по уклону|Fall from slope',0,1,'Горизонтальная длина|Horizontal run','м',12,'Уклон|Slope','%',2,'Перепад|Fall','мм','Длина по оси|Sloping length','м','Δh = 10 L i   ·   S = L √(1 + (i / 100)²)','Введите уклон в процентах. Например, 1 % соответствует 10 мм на метр. Перепад указан по модулю.|Enter a percentage. A 1% slope drops 10 mm per metre. The result is an absolute difference.',(l,i)=>[10*l*i,l*Math.hypot(1,i/100)]],
['opening','Проём для трубы|Pipe opening',0,5,'Наружный диаметр|Outside diameter','мм',110,'Зазор с каждой стороны|Gap per side','мм',25,'Диаметр проёма|Opening diameter','мм','Сторона квадрата|Square side','мм','D = d + 2(t + c)','Перпендикулярное пересечение. Толщина изоляции t и зазор c задаются отдельно. Гильзу, заделку и допустимость проёма согласуйте по проекту.|Perpendicular crossing only. Insulation t and clearance c are separate. Check sleeve, sealing and structural approval independently.',(d,c,t)=>[d+2*(t+c),d+2*(t+c)],'Толщина изоляции|Insulation thickness','мм',20],
['velocity','Скорость потока|Flow velocity',1,0,'Расход|Volume flow','м³/ч',10,'Внутренний диаметр|Inside diameter','мм',50,'Средняя скорость|Mean velocity','м/с','Площадь сечения|Flow area','см²','v = Q / (3600 A)   ·   A = π(d / 1000)² / 4','Для полностью заполненной круглой трубы. Используйте фактический внутренний диаметр, а не обозначение DN. В формуле A выражена в м².|Full circular pipe. Use the actual bore, not nominal DN. A in the equation is in m².',(q,d)=>[q/3600/(Math.PI*(d/1000)**2/4),Math.PI*d*d/400]],
['bore','Диаметр по расходу|Bore from flow',1,0,'Расход|Volume flow','м³/ч',10,'Заданная скорость|Target velocity','м/с',1.5,'Внутренний диаметр|Inside diameter','мм','Площадь сечения|Flow area','см²','d = 1000 √(4 Q / (3600 π v))','Результат — расчётное сечение. Для выбора типоразмера проверьте толщину стенки и потери давления.|The calculated bore is not a nominal pipe size. Check wall thickness and pressure loss before selection.',(q,v)=>[1000*Math.sqrt(4*q/(3600*Math.PI*v)),10000*q/3600/v]],
['volume','Объём трубопровода|Pipe volume',1,0,'Внутренний диаметр|Inside diameter','мм',80,'Длина трубы|Pipe length','м',25,'Объём воды|Water volume','л','Объём в кубометрах|Cubic volume','м³','V = π(d / 1000)² L / 4','Объём прямого заполненного участка в м³. Для литров умножьте на 1000. Арматура и оборудование не учтены.|Full straight pipe volume in m³. Multiply by 1000 for litres. Excludes valves and equipment.',(d,l)=>[Math.PI*d*d*l/4000,Math.PI*d*d*l/4e6]],
['surface','Площадь покрытия|Coating area',1,0,'Наружный диаметр|Outside diameter','мм',108,'Длина участка|Run length','м',20,'Боковая поверхность|Lateral area','м²','Длина окружности|Circumference','мм','S = π d L / 1000   ·   C = π d','Для цилиндрического участка без торцов, нахлёстов и запаса. Для наружного покрытия изоляции укажите диаметр поверх неё.|Cylinder only, excluding ends, overlaps and waste. For cladding use the diameter over insulation.',(d,l)=>[Math.PI*d*l/1000,Math.PI*d]],
['plate','Масса стального листа|Steel plate mass',2,2,'Длина|Length','мм',2000,'Ширина|Width','мм',1000,'Масса листа|Plate mass','кг','Площадь одной грани|One face area','м²','m = a b t × 7850 / 10⁹','Принята плотность 7850 кг/м³. Сплошной прямоугольный лист без вырезов, покрытий и допусков проката.|Assumes 7850 kg/m³. Solid rectangular plate without cutouts, coating or rolling tolerances.',(a,b,t)=>[a*b*t*7850/1e9,a*b/1e6],'Толщина|Thickness','мм',8],
['cabin','Площадь кабины|Lift car area',2,4,'Ширина между стенками|Wall-to-wall width','мм',1100,'Глубина между стенками|Wall-to-wall depth','мм',1400,'Площадь прямоугольника|Rectangle area','м²','Диагональ|Diagonal','мм','S = a b / 10⁶   ·   D = √(a² + b²)','Замер на высоте 1 м без отделки. Только прямоугольная кабина без ниш и выступов. Площадь входа глубиной более 100 мм включают отдельно по п. 5.4.2.1.2. Здесь она не учтена.|Measure at 1 m without finishes. Plain rectangular car only. Entrance areas deeper than 100 mm require separate inclusion under §5.4.2.1.2 and are excluded here.',(a,b)=>[a*b/1e6,Math.hypot(a,b)]],
];
function solve(i,args){
 const vals=args.map(x=>/^\d+(?:[.,]\d+)?$/.test(String(x).trim())?Number(String(x).replace(',','.')):NaN);
 if(vals.some((v,j)=>!Number.isFinite(v)||v>1e8||v<0||(!v&&!(i===1&&j===1||i===2&&j>0)))||i===0&&vals[1]>90)return null;
 const answer=tools[i][16](...vals);return answer.every(Number.isFinite)?answer:null
}
const groups=['Трассировка|Routing','Трубопроводы|Pipework','Геометрия|Geometry'];
const services=[
['heat-substations','Проектирование ИТП|Heat substation design','Проверим, как разместить теплообменники, насосы и арматуру в заданных границах помещения и сохранить доступ к оборудованию.|We check how heat exchangers, pumps and valves fit within the plant room while preserving maintenance access.','План и разрезы помещения, расположение вводов, технические условия, нагрузки и температурные графики по системам.|Room plans and sections, service entries, connection requirements, loads and temperature schedules.','Сопоставим варианты обвязки. Проверим проходы, уклоны, дренаж и путь выноса самого крупного узла через проём.|Compare piping layouts, review clearances, falls and drainage, then trace the removal path for the largest unit.','Тепломеханическая схема, план оборудования, разрезы, спецификация и задания на электроснабжение и автоматизацию.|Process schematic, plant layout, sections, equipment schedule and requirements for power and controls.','Как учесть замену насоса?|How is pump replacement considered?','Покажем свободную зону перед двигателем и проверим маршрут до двери по габаритам выбранной модели. Для проверки нужны данные производителя.|We mark motor withdrawal space and check the route to the door against the selected manufacturer’s dimensions.',[3,4,5,6]],
['bim-coordination','BIM-координация инженерных систем|MEP BIM coordination','Разберём пересечения трасс с конструкциями и другими системами. Каждое замечание привяжем к месту в модели и ответственному разделу.|We review clashes between services and structures and link each issue to its model location and responsible discipline.','Связанные модели одной ревизии, правила общих координат, список систем и согласованные допуски.|Linked models from the same revision, shared coordinates, system list and agreed tolerances.','Проверим привязку моделей и отметки. Разделим физические пересечения, зоны обслуживания и места с предусмотренными отверстиями.|Verify coordinates and levels. Separate physical clashes from access issues and crossings with planned openings.','Реестр замечаний с ID элементов, видами и приоритетами. После обновления моделей возможна повторная проверка.|Issue register with element IDs, views and priorities. Updated models can be checked again.','Достаточно ли наличия семейства проходки?|Does an opening family resolve a clash?','Проверяем положение и свободное сечение по геометрии, включая изоляцию. Одного совпадения имени семейства недостаточно.|We verify the position and clear geometry including insulation. A family name alone does not demonstrate clearance.',[0,1,2]],
['structures','Железобетонные конструкции|Reinforced concrete design','Согласуем конструктивную схему с архитектурой и инженерными трассами до деталировки армирования.|We coordinate the structural scheme with architecture and services before reinforcement detailing.','Архитектурные планы, сетка осей, нагрузки, задания на проёмы и закладные. Для оснований нужны данные изысканий.|Architectural plans, grids, loads, openings and embed requirements. Foundations require ground investigation data.','Уточним опирание и нагрузки, проверим расположение проёмов относительно рабочих зон армирования, согласуем узлы.|Review supports and loads, check openings against reinforcement zones and coordinate connection details.','В согласованный комплект КЖ могут войти опалубочные планы, схемы армирования, узлы и ведомости.|The agreed package may include formwork plans, reinforcement drawings, details and schedules.','Можно ли предусмотреть новый проём в существующей плите?|Can an existing slab receive a new opening?','Сначала нужны данные о фактическом армировании, состоянии конструкции и нагрузках. Размер из калькулятора не является разрешением на резку.|Existing reinforcement, condition and loads must be established first. Calculator dimensions do not authorise cutting.',[2,7]],
['automation','Автоматизация проектирования|Design automation','Начнём с одной повторяемой операции. Например, из таблицы обмеров сформируем ведомость и отметим пропуски в исходных данных.|Start with a repeatable task such as converting survey records into a schedule and flagging missing values.','Обезличенный пример файла, шаблон результата, правила именования и два-три примера исключений.|An anonymised file, expected output template, naming rules and two or three exception cases.','Разберём ручной процесс, подготовим прототип и сравним результат с эталонным комплектом. Ошибочные строки вынесем отдельно.|Map the manual process, build a prototype and compare its output with an approved example. Flag invalid rows separately.','Сценарий пакетной обработки, журнал ошибок, контрольный набор и инструкция для сотрудников.|Batch processing script, error log, test dataset and operator guide.','Что делать, если формы обмеров отличаются?|What if survey templates differ?','Сначала составим таблицу соответствия полей. Неоднозначные значения оставим на проверку инженеру.|We map the fields first and leave ambiguous values for engineering review.',[7]],
['lift-design','Проектирование лифтов и шахт|Lift and shaft design','Проверим, можно ли установить выбранное оборудование в новой или существующей шахте и какие работы потребуются смежным разделам.|We assess how selected equipment fits a new or existing shaft and identify work for adjacent disciplines.','Обмеры шахты по этажам, глубина приямка, высота верхнего этажа, паспорт старого лифта и задание поставщика.|Floor-by-floor surveys, pit depth, headroom, existing lift data and supplier drawings.','Сопоставим фактические габариты с заданием завода. Уточним проёмы, места креплений, опоры и требования к электроснабжению.|Compare surveyed dimensions with supplier requirements and review openings, brackets, supports and power needs.','Планы и разрезы шахты, привязки оборудования и задания строителям и электрикам. Расчёт усиления согласуется отдельно.|Shaft plans and sections, equipment setting-out and builder and electrical requirements. Strengthening design is scoped separately.','Можно ли заменить 500 кг на 630 кг?|Can a 500 kg lift be replaced by a 630 kg model?','Одних размеров кабины недостаточно. Потребуются проверка шахты, нагрузок на конструкции и подтверждённое задание изготовителя.|Car dimensions alone cannot answer this. Shaft geometry, structural loads and confirmed manufacturer requirements are needed.',[8,7]],
['revit-tools','Инструменты и плагины Revit|Revit tools and add-ins','Автоматизируем конкретную операцию в Revit. Пример задачи — переход от замечания по трубопроводу к нужному участку на плане и в 3D.|Automate a specific Revit task, such as navigating from a pipe issue to its location in plan and 3D.','Версия Revit, перечень расширений, тестовая модель без конфиденциальных данных и запись обычного сценария работы.|Revit version, installed extensions, anonymised test model and a recording of your normal workflow.','Определим, какие элементы и связи читать, согласуем действия при ошибках и проверим прототип на копии модели.|Identify elements and links to read, agree on error handling and test the prototype on a model copy.','По договорённости — команда pyRevit или надстройка Revit API, инструкция по установке и примеры проверки.|An agreed pyRevit command or Revit API add-in, installation instructions and verification examples.','Будет ли инструмент менять модель?|Will the tool edit the model?','Для навигации можно ограничиться просмотром. Любые изменения геометрии и параметров оговариваются отдельно до разработки.|Navigation can be read-only. Geometry and parameter edits are agreed separately before development.',[0,1,2]]
];
const units={'мм':'mm','м':'m','м³/ч':'m³/h','м/с':'m/s','см²':'cm²','м³':'m³','м²':'m²','л':'L','кг':'kg'};
function diagram(i,v){
 const line=(x,y,a,b)=>'<path d="M'+x+' '+y+' L'+a+' '+b+'"/>',txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
 let z='',d='';
 if(i<2){
 let angle=i?Math.atan(v[1]/100):v[1]*Math.PI/180, k=Math.min(226/Math.cos(angle),102/Math.sin(angle)),dx=k*Math.cos(angle),dy=k*Math.sin(angle),x=225-dx/2,y=100+dy/2,a=x+dx,b=y-dy;
 let p='M'+(i?x:45)+' '+y+' H'+x+' L'+a+' '+b+' H'+(i?a:405);
 z='<path d="'+p+'" stroke="#85c6bc" stroke-width="19"/><path d="'+p+'" stroke="#1b4653" stroke-width="16"/><path d="'+p+'" stroke="#abdbd5" stroke-dasharray="9 4 2 4"/>';
 d='<g stroke-dasharray="3 4">'+line(x,y,x,181)+line(a,b,a,181)+line(a,b,430,b)+line(x,y,430,y)+'</g>'+line(x,174,a,174)+line(421,b,421,y)+txt(225,193,i?'L':'X')+txt(405,105,i?'Δh':'H')+txt(207,85,i?'S':'L')+txt(89,33,i?'i = '+v[1]+' %':'α = '+v[1]+'°');
 for(let [u,w] of [[x,y],[a,b]])d+='<circle cx="'+u+'" cy="'+w+'" r="4" fill="#d7bb79"/>';
 }else if(i<=6){
 z='<path fill="#183849" d="M140 32H310a36 66 0 0 1 0 132H140Z"/><ellipse cx="140" cy="98" rx="38" ry="66" fill="#275565"/><ellipse cx="140" cy="98" rx="31" ry="55" fill="#102438"/>'+line(140,32,310,32)+line(140,164,310,164);
 if(i===2)z+='<ellipse cx="140" cy="98" rx="54" ry="87" stroke-dasharray="5 4"/>';
 d=line(140,43,140,153)+txt(122,103,i===6?'dₒ':'d')+line(135,43,145,43)+line(135,153,145,153);
 if(i===3||i===4)d+=line(192,98,397,98)+line(385,89,397,98)+line(385,107,397,98)+txt(370,80,'Q');
 if(i>=5)d+=line(140,180,310,180)+txt(225,196,'L')+line(140,175,140,185)+line(310,175,310,185);
 }else{
 z='<rect x="98" y="38" width="254" height="120" fill="#183849"/>';
 if(i===8)z+='<path d="M106 150V46H344V150H296M106 150H154" stroke-width="4"/>';
 if(i===7)z+='<path d="M98 158l10 10h254V48l-10-10m0 120 10 10"/>';
 d=line(98,182,352,182)+line(98,177,98,187)+line(352,177,352,187)+txt(225,176,'a')+txt(78,100,'b');
 if(i===8)d+='<path stroke-dasharray="5 5" d="M98 38L352 158"/>';
 }
 return '<svg viewBox="0 0 450 210" role="img" aria-label="'+tr(tools[i][1])+'"><g fill="none" stroke="#87c7c1" stroke-width="1.5" stroke-linejoin="round">'+z+'</g><g stroke="#d7bb79" fill="none">'+d+'</g></svg>'
}
let lang=0,integrated=true;
const tr=s=>s.split('|')[lang]||s.split('|')[0],unit=u=>lang&&units[u]||u,num=i=>String(i+1).padStart(2,'0');
const fmt=x=>x!==0&&(Math.abs(x)<.0001||Math.abs(x)>=1e9)?x.toExponential(4).replace('.',lang?'.':','):x.toLocaleString(lang?'en-US':'ru-RU',{maximumFractionDigits:Math.abs(x)<1?6:3});
const base=()=>lang?'/en/':'/',link=(k,i)=>!integrated?'#'+(lang?'en/':'')+k+(i??''):base()+(k==='s'?'services/'+services[i][0]+'/':k==='all'?'services/':'calc/'+(i!=null?tools[i][0]+'/':''));
const logo='<b>PAR<span>.</span>BIM</b>';
const specs=[
['lifts','Лифты в жилом доме|Residential lifts',4,'СП 54.13330.2022 · В.1','В.1 · n, S → N, v',
[['Этажность дома|Storeys','',12],['Макс. площадь квартир на этаже|Max. flats area per floor','м²',520]],
'Табличный ориентир для МКД с лифтами. Высота этажа 2,8 м, 18 м² на жителя, интервал 81–100 с. При иных условиях нужен расчёт по ГОСТ Р 52941. Обязательность установки, доступность и пожарные требования проверяют отдельно.|For apartment buildings with lifts. Assumes 2.8 m storeys, 18 m² per resident and 81–100 s interval. Other cases require traffic analysis under GOST R 52941. Check installation requirements, accessibility and fire safety separately.',
(n,s)=>{
 if(!Number.isInteger(n)||n<2||n>25)return tr('Табличный режим доступен для 2–25 этажей. Введите целое число.|Enter an integer from 2 to 25 storeys.');
 let max=n<=12?600:450;
 if(s>max)return tr('Превышен табличный предел площади. Нужен расчёт по ГОСТ Р 52941. Предел, м² — |Above table range. GOST R 52941 analysis required. Limit in m² — ')+max;
 let count=n<=9?1:n<=19?2:s<=350?3:4,cap=tr('630 или 1000|630 or 1000'),speed=n<=17?1:1.6;
 return [['Минимум по таблице|Table minimum',count,'шт.'],['Скорость|Speed',speed,'м/с'],tr('Грузоподъёмность, кг — |Rated loads, kg — ')+['',cap,'400 + ('+cap+')','400 + 2 × ('+cap+')','2 × 400 + 2 × ('+cap+')'][count]+'. '+tr('Предел площади для строки, м² — |Area limit for this row, m² — ')+(count===3?350:max)]
}],
['insulation','Толщина теплоизоляции|Insulation thickness',0,'СП 61.13330.2012 · В.2.3','δ = d × (exp(2π λ Rₑ × (t₁ − tₛ)/(tₛ − tₐ)) − 1) / 2',
[['Наружный диаметр трубы|Outside diameter','мм',108],['Теплопроводность λ|Conductivity λ','Вт/(м·К)',0.045],['Наружное сопротивление Rₑ|External resistance Rₑ','м·К/Вт',0.25],['Температура среды в трубе t₁|Fluid temperature t₁','°C',95],['Температура поверхности tₛ|Surface temperature tₛ','°C',40],['Температура воздуха tₐ|Ambient temperature tₐ','°C',20]],
'Горячая цилиндрическая труба, один слой. Задайте расчётные λ и наружное линейное сопротивление теплоотдаче по условиям прокладки. Уточните Rₑ для полученного диаметра. Критерий температуры поверхности не заменяет проверку теплопотерь.|Single layer on a hot cylindrical pipe. Use design conductivity and external linear heat transfer resistance for the installation. Recheck resistance at the resulting diameter. Check heat loss separately.',
(d,k,r,a,b,c)=>{
 if(!(a>b&&b>c))return tr('Необходимо t₁ > tₛ > tₐ.|Require t₁ > tₛ > tₐ.');
 let t=d*Math.expm1(2*Math.PI*k*r*(a-b)/(b-c))/2;
 if(!Number.isFinite(t)||t>1e5)return tr('Проверьте единицы и температуры.|Check units and temperatures.');
 return [['Расчётная толщина|Calculated thickness',t,'мм'],['Диаметр с изоляцией|Insulated diameter',d+2*t,'мм'],tr('Заданная температура поверхности должна быть обоснована для объекта. Толщина указана без округления до сортамента.|Confirm the surface temperature criterion for the project. Thickness is not rounded to a product size.')]
}],
['heating','Гидравлика отопления|Heating hydraulics',0,'СП 60.13330.2020 · И.1','v = 4Q / (3600 π (d / 1000)²)',
[['Расход воды|Water flow','м³/ч',2],['Внутренний диаметр|Bore','мм',32],['Допустимый шум|Noise limit','дБА',30,[25,30,35,40]],['Сумма местных сопротивлений Σζ|Local resistance sum Σζ','',10],['Арматура|Valves','',1,['Шаровые краны|Ball valves','Вентили / регулирующая|Globe / control valves']]],
'Для узла водяного отопления. Коэффициенты приведите к скорости в трубе. Учитывайте наиболее строгое помещение и арматуру с наибольшим сопротивлением в пределах 30 м в обе стороны. Потери давления и балансировка не рассчитываются.|Water heating node. Refer coefficients to pipe velocity. Use the strictest room and highest resistance valve within 30 m on either side. Pressure losses and balancing are excluded.',
(q,d,db,z,type)=>{
 let col=[5,10,15,20,30].findIndex(x=>z<=x);
 if(col<0)return tr('Σζ больше 30, за пределами таблицы.|Σζ above 30 is outside the table.');
 let lim=[[[1.5,1.5],[1.1,.7],[.9,.55],[.75,.5],[.6,.4]],[[1.5,1.5],[1.5,1.2],[1.2,1],[1,.8],[.85,.65]],[[1.5,1.5],[1.5,1.5],[1.5,1.1],[1.2,.95],[1,.8]],[[1.5,1.5],[1.5,1.5],[1.5,1.5],[1.5,1.5],[1.3,1.2]]][(db-25)/5][col][type],v=4*q/(3600*Math.PI*(d/1000)**2);
 return [['Скорость воды|Velocity',v,'м/с'],['Предел И.1|Table limit',lim,'м/с'],tr(v>lim?'Скорость выше табличного предела.|Velocity exceeds the table limit.':'Скорость в пределах выбранной строки.|Velocity within the selected limit.')+' Σζ ≤ '+[5,10,15,20,30][col]]
}],
['water','Внутренний водопровод|Domestic water',1,'СП 30.13330.2020 · 5.3','q = max(5 q₀ α, qₘₐₓ)',
[['Расход прибора q₀|Fixture flow q₀','л/с',0.2],['Коэффициент α|Coefficient α','',0.4],['Наибольший расход прибора|Largest fixture flow','л/с',0.3]],
'Концевой участок одной сети. Выберите q₀ по п. 5.2, α по приложению Б. Используйте Б.1 при P > 0,1 и N ≤ 200, иначе Б.2. Не учитываются специальные режимы и противопожарный расход.|Terminal section of a single network. Obtain q₀ from §5.2 and α from Annex B. Use B.1 if P > 0.1 and N ≤ 200, otherwise B.2. Excludes special cases and fire flow.',
(q,a,m)=>{let b=5*q*a,r=Math.max(b,m);return [['Расход участка|Design flow',r,'л/с'],['В пересчёте|Equivalent',3.6*r,'м³/ч'],'5 q₀ α = '+fmt(b)+' '+unit('л/с')+'. '+tr(b<m?'Принят минимум по прибору.|Largest fixture governs.':'Принят расчётный расход.|Calculated flow governs.')]}],
['beam','Стальная балка на изгиб|Steel beam bending',2,'СП 16.13330.2017 · 8.2.1','σ = 1000 M / Wₙ · η = σ / (Rᵧ γс)',
[['Расчётный момент M|Design moment M','кН·м',24],['Момент сопротивления нетто Wₙ,min|Net section modulus Wₙ,min','см³',140],['Расчётное сопротивление Rᵧ|Design resistance Rᵧ','МПа',235],['Условия работы γс|Working factor γс','',1]],
'Балка 1-го класса, изгиб в одной главной плоскости. Задайте модуль момента, сопротивление с учётом толщины проката и коэффициент условий работы. Отдельно проверяют срез, устойчивость, прогиб, опоры и соединения.|Class 1 beam, bending about one principal axis. Enter absolute moment, thickness-dependent design resistance and working factor. Check shear, stability, deflection, supports and connections separately.',
(m,w,r,c)=>{let x=1000*m/w,k=x/(r*c);return [['Напряжение|Stress',x,'МПа'],['Использование|Utilisation',k*100,'%'],tr(k>1?'Превышен предел по изгибу.|Bending limit exceeded.':'Критерий по изгибу выполнен.|Bending criterion met.')+' Wₙ,min ≥ '+fmt(1000*m/(r*c))+' '+unit('см³')]}],
['loads','Нагрузка на перекрытие|Floor live load',2,'СП 20.13330.2016 · 8.3, 8.2.7','p = γf pₙ   ·   F = p A',
[['Грузовая площадь A|Tributary area A','м²',20],['Полная нормативная нагрузка pₙ|Characteristic load pₙ','кПа',1.5]],
'Жилые помещения квартир. Учтена одна равномерная временная нагрузка без снижения по площади. Собственный вес, перегородки, оборудование, сочетания и несущая способность плиты проверяются отдельно.|Apartment living rooms. One uniformly distributed variable load without area reduction. Check dead load, partitions, equipment, combinations and slab capacity separately.',
(a,p)=>{if(p<1.5)return tr('Для квартир в этом режиме минимум 1,5 кПа.|This apartment case requires at least 1.5 kPa.');let f=p<2?1.3:1.2;return [['Расчётная нагрузка|Design pressure',p*f,'кПа'],['Итого на площадь|Resultant force',p*f*a,'кН'],'γf = '+fmt(f)+' · '+tr('Нормативная сила |Characteristic force ')+fmt(p*a)+' '+unit('кН')]}]
];
Object.assign(units,{'кН':'kN','кПа':'kPa','кН·м':'kN·m','МПа':'MPa','см³':'cm³','л/с':'L/s','Вт/(м·К)':'W/(m·K)','м·К/Вт':'m·K/W','дБА':'dBA','шт.':'units'});
// Nominal geometry and energy balances. Numeric entries use the displayed units.
Object.assign(units,{'кг/м³':'kg/m³','кДж/(кг·К)':'kJ/(kg·K)','кВт':'kW','К':'K','кг/с':'kg/s','Гкал/ч':'Gcal/h','кг/м':'kg/m','МВт':'MW'});
const rho=['Плотность ρ|Density ρ','кг/м³',1000], heatCapacity=['Теплоёмкость cₚ|Specific heat cₚ','кДж/(кг·К)',4.18], delta=['Перепад температур ΔT|Temperature difference ΔT','К',20], flow=['Объёмный расход Q|Flow Q','м³/ч',9], steel=['Плотность стали|Steel density','кг/м³',7850], count=['Количество|Quantity','шт.',3];
const thermal='Укажите положительный перепад температур. Для однофазной жидкости без теплопотерь. В примере заданы приближённые свойства воды. Для растворов и других температур задайте свои значения.|Use a positive temperature difference. Single-phase liquid and no heat losses. Example values approximate water. Enter actual properties for mixtures or other temperatures.';
specs.push(
['heat-flow','Расход теплоносителя|Heat transfer fluid flow',0,'Тепловой баланс|Heat balance','ṁ = P / (cₚ ΔT)  ·  Q = 3600 ṁ / ρ',
 [['Мощность P|Thermal power P','кВт',209],delta,heatCapacity,rho],thermal,
 (p,t,c,r)=>[['Объёмный расход|Volume flow',3600*p/(c*t*r),'м³/ч'],['Массовый расход|Mass flow',p/(c*t),'кг/с'],tr('При той же мощности меньший перепад температур требует большего расхода.|For the same load, a smaller temperature drop requires a higher flow rate.')]],
['heat-load','Тепловая мощность|Heat duty',0,'Тепловой баланс|Heat balance','ṁ = Q ρ / 3600  ·  P = ṁ cₚ ΔT',
 [flow,delta,heatCapacity,rho],thermal,
 (q,t,c,r)=>[['Тепловая мощность|Thermal power',q*r*c*t/3600,'кВт'],['Массовый расход|Mass flow',q*r/3600,'кг/с'],tr('Результат относится к одной стороне теплообменника и не определяет площадь поверхности теплообмена.|This duty applies to one side of the exchanger. Sizing the heat transfer area requires more data.')]],
['heat-units','кВт и Гкал/ч|kW and Gcal/h',0,'Перевод единиц|Power conversion','1 Гкал/ч = 1163 кВт = 1,163 МВт|1 Gcal/h = 1163 kW = 1.163 MW',
 [['Мощность|Power','',1163],['Исходная единица|Input unit','',0,['кВт|kW','Гкал/ч|Gcal/h','МВт|MW']]],
 'Использована международная калория, 1 кал = 4,1868 Дж. Это единицы мощности. Для энергии за период нужно учитывать длительность работы.|Uses the international table calorie of 4.1868 joules. These are power units. To find energy, account for operating time.',
 (x,k)=>{let p=x*[1,1163,1000][k];return [[k===1?'Мощность, кВт|Power in kW':'Мощность, Гкал/ч|Power in Gcal/h',k===1?p:p/1163,k===1?'кВт':'Гкал/ч'],[k===2?'Киловатты|Kilowatts':'Мегаватты|Megawatts',k===2?p:p/1000,k===2?'кВт':'МВт'],tr('Коэффициент следует из соотношения джоулей и калорий с учётом 3600 секунд в часе.|The conversion uses the joule equivalent of a calorie and 3600 seconds per hour.')]}],
['friction-loss','Потери давления|Pipe pressure loss',0,'Дарси — Вейсбах|Darcy–Weisbach','Δp = (λL / D + Σζ) ρv² / 2',
 [['Внутренний диаметр|Inside diameter','мм',50],['Длина участка L|Length L','м',20],['Скорость v|Velocity v','м/с',1],['Коэффициент Дарси λ|Darcy friction factor λ','',0.025],['Местные сопротивления Σζ|Local loss sum Σζ','',2],rho],
 'Для участка постоянного диаметра без изменения плотности. D в формуле задан в метрах. Задайте коэффициент Дарси для вашего режима и шероховатости. Местные сопротивления отнесены к одной скорости. Перепад отметок не учтён.|Constant bore and density. D is in metres. Use the Darcy factor for the applicable flow regime and roughness. All local losses use the same velocity. Elevation changes are excluded.',
 (d,l,v,f,z,r)=>{let p=(f*l/(d/1000)+z)*r*v*v/2;return [['Перепад давления|Pressure drop',p/1000,'кПа'],['Потеря напора|Head loss',p/(r*9.80665),'м'],tr('Линейные потери|Major loss')+' '+fmt(f*l*r*v*v/(2*d))+' '+unit('кПа')+' · '+tr('Местные потери|Minor loss')+' '+fmt(z*r*v*v/2000)+' '+unit('кПа')]}],
['pump-power','Мощность насоса|Pump power',0,'Гидравлика|Hydraulics','P = ρgQH / 3600000  ·  Pₑ = P / η',
 [flow,['Напор H|Head H','м',20],['Общий КПД агрегата|Overall efficiency','%',70],rho],
 'Введите общий КПД насоса, двигателя и привода в рабочей точке. Для несжимаемой жидкости при g = 9,80665 м/с². Для выбора насоса нужны характеристика сети и рабочая кривая производителя.|Enter combined pump, motor and drive efficiency at the operating point. Incompressible fluid and standard gravity of 9.80665 m/s². Equipment selection requires system and manufacturer curves.',
 (q,h,e,r)=>{if(e>100)return tr('КПД не может превышать 100 %.|Efficiency cannot exceed 100%.');let p=r*9.80665*q*h/3600000;return [['Потребление|Electric input',100*p/e,'кВт'],['Гидравлическая мощность|Hydraulic power',p,'кВт'],tr('КПД в формуле задан долей единицы. Расчёт не включает запас мощности.|The formula uses efficiency as a fraction. No power margin is included.')]}],
['expansion-volume','Расширение жидкости|Fluid expansion',0,'Сохранение массы|Mass conservation','V₂ = V₁ ρ₁ / ρ₂  ·  ΔV = V₂ − V₁',
 [['Исходный объём V₁|Initial volume V₁','л',1500],['Начальная плотность ρ₁|Initial density ρ₁','кг/м³',998],['Конечная плотность ρ₂|Final density ρ₂','кг/м³',972]],
 'Для неизменной массы жидкости без кипения и подпитки. Укажите плотности при исходной и конечной температуре. Для подбора расширительного бака также нужны давления и полезная вместимость.|For a fixed mass without boiling or makeup. Enter the densities at the initial and final temperatures. Expansion vessel sizing also requires pressures and usable capacity.',
 (v,a,b)=>[['Изменение объёма|Volume change',v*(a-b)/b,'л'],['Конечный объём|Final volume',v*a/b,'л'],tr(a<b?'Знак минус означает уменьшение объёма.|A negative change indicates contraction.':'Получен прирост жидкости по объёму, а не номинальный объём бака.|This is fluid volume change only. Vessel capacity must be calculated separately.')]],
['tube-mass','Масса профильной трубы|Hollow section mass',2,'Прямоугольный профиль|Rectangular section','A = ab − (a − 2t)(b − 2t)  ·  m = ρAL',
 [['Ширина a|Width a','мм',100],['Высота b|Depth b','мм',60],['Толщина стенки t|Wall thickness t','мм',4],['Суммарная длина L|Total length L','м',12],steel],
 'Условное сечение с прямыми углами и постоянной стенкой. Скругления, сварной шов и допуски не учтены. Для закупки сверяйте массу метра с сортаментом производителя.|Ideal sharp corners and uniform wall. Corner radii, welds and tolerances are excluded. Verify mass per metre with the manufacturer before ordering.',
 (a,b,t,l,r)=>{if(2*t>=Math.min(a,b))return tr('Удвоенная толщина должна быть меньше обеих сторон.|Twice the wall thickness must be smaller than either side.');let area=2*t*(a+b-2*t),m=r*area/1e6;return [['Суммарная масса|Total mass',m*l,'кг'],['Масса метра|Mass per metre',m,'кг/м'],tr('Площадь сечения|Cross section')+' '+fmt(area)+' '+tr('мм²|mm²')]}],
['rebar','Масса арматуры|Rebar mass',2,'Круглое сечение|Round section','A = πd² / 4  ·  m = ρALN',
 [['Номинальный диаметр d|Nominal diameter d','мм',12],['Длина стержня L|Bar length L','м',6],['Число стержней N|Bar count N','шт.',20],steel],
 'Использована номинальная площадь круглого стержня. Укажите длину заготовки с учётом загибов и нахлёстов. Потери при раскрое и допуски проката не учтены.|Based on nominal circular area. Include bends and laps in the cut length. Cutting waste and manufacturing tolerances are excluded.',
 (d,l,n,r)=>{if(!Number.isInteger(n))return tr('Число стержней должно быть целым.|Enter a whole number of bars.');let m=r*Math.PI*d*d/4e6;return [['Общая масса|Total mass',m*l*n,'кг'],['Масса метра|Mass per metre',m,'кг/м'],tr('Суммарная длина|Total length')+' '+fmt(l*n)+' '+unit('м')]}],
['concrete','Объём бетона|Concrete volume',2,'Прямоугольные элементы|Rectangular elements','V = (L B H − V₀) N',
 [['Длина L|Length L','м',6],['Ширина B|Width B','м',3],['Толщина H|Depth H','м',0.2],['Вычеты на один элемент V₀|Voids per element V₀','м³',0.1],count],
 'Одинаковые плиты, стены или фундаменты прямоугольной формы. Введите объём проёмов одного элемента без повторного учёта. В объём не добавляются потери при укладке.|Identical rectangular slabs, walls or footings. Enter the volume of openings in one element, counting overlaps once. Placement losses are excluded.',
 (l,b,h,v,n)=>{let x=l*b*h-v;if(!Number.isInteger(n)||x<=1e-12*l*b*h)return tr('Нужно целое количество и вычеты меньше объёма элемента.|Use a whole quantity and voids smaller than the element.');return [['Всего бетона|Net volume',x*n,'м³'],['На один элемент|Per element',x,'м³'],tr('Объём до вычетов|Gross volume')+' '+fmt(l*b*h*n)+' '+unit('м³')]}],
['shaft','Площадь шахты лифта|Lift shaft area',4,'Габариты в свету|Clear dimensions','S = a b  ·  P = 2(a + b)',
 [['Ширина в свету a|Clear width a','мм',2000],['Глубина в свету b|Clear depth b','мм',2200]],
 'Для прямоугольной шахты в одном горизонтальном сечении. Площадь не подтверждает возможность установки лифта. Сопоставьте обмеры по высоте и отклонения стен с заданием завода.|One horizontal section of a rectangular shaft. Area alone does not establish lift compatibility. Check measurements at each level and wall deviations against the supplier layout.',
 (a,b)=>[['Площадь в свету|Clear area',a*b/1e6,'м²'],['Периметр|Perimeter',2*(a+b)/1000,'м'],tr('Диагональ прямоугольника|Rectangle diagonal')+' '+fmt(Math.hypot(a,b))+' '+unit('мм')]]
);

const fieldNumber = x => String(x).replace('.',lang?'.':',');
groups.push('Расчёты по СП|Russian codes','Тепло и гидравлика|Heat and hydraulics','Объёмы и масса|Quantities and geometry');
specs.forEach(([slug,title,service],n)=>{tools.push([slug,title,n<6?3:n<12?4:5,service]);services[service][8].push(9+n)});
const labelOption=x=>typeof x==='string'?tr(x):String(x);
const [b1,b2]=[[[2,0.39,0.39,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4],[4,0.58,0.62,0.65,0.69,0.72,0.76,0.78,0.8,0.8,0.8],[6,0.72,0.78,0.83,0.9,0.97,1.04,1.11,1.16,1.2,1.2],[8,0.84,0.91,0.99,1.08,1.18,1.29,1.39,1.5,1.58,1.59],[10,0.95,1.04,1.14,1.25,1.38,1.52,1.66,1.81,1.94,1.97],[12,1.05,1.15,1.28,1.41,1.57,1.74,1.92,2.11,2.29,2.36],[14,1.14,1.27,1.41,1.57,1.75,1.95,2.17,2.4,2.63,2.75],[16,1.25,1.37,1.53,1.71,1.92,2.15,2.41,2.69,2.96,3.14],[18,1.32,1.47,1.65,1.85,2.09,2.35,2.55,2.97,3.24,3.53],[20,1.41,1.57,1.77,1.99,2.25,2.55,2.88,3.24,3.6,3.92],[22,1.49,1.67,1.88,2.13,2.41,2.74,3.11,3.51,3.94,4.33],[24,1.57,1.77,2,2.26,2.57,2.93,3.33,3.78,4.27,4.7],[26,1.64,1.86,2.11,2.39,2.73,3.11,3.55,4.04,4.6,5.11],[28,1.72,1.95,2.21,2.52,2.88,3.3,3.77,4.3,4.94,5.51],[30,1.8,2.04,2.32,2.65,3.03,3.48,3.99,4.56,5.27,5.89],[32,1.87,2.13,2.43,2.77,3.18,3.66,4.2,4.82,5.6,6.24],[34,1.94,2.21,2.53,2.9,3.33,3.84,4.42,5.08,5.92,6.65],[36,2.02,2.3,2.63,3.02,3.48,4.02,4.63,5.33,6.23,7.02],[38,2.09,2.38,2.73,3.14,3.62,4.2,4.84,5.58,6.6,7.43],[40,2.16,2.47,2.83,3.26,3.77,4.38,5.05,5.83,6.91,7.84],[45,2.33,2.67,3.08,3.53,4.12,4.78,5.55,6.45,7.72,8.8],[50,2.5,2.88,3.32,3.8,4.47,5.18,6.05,7.07,8.52,9.9],[55,2.66,3.07,3.56,4.07,4.82,5.58,6.55,7.69,9.4,10.8],[60,2.83,3.27,3.79,4.34,5.16,5.98,7.05,8.31,10.2,11.8],[65,2.99,3.46,4.02,4.61,5.5,6.38,7.55,8.93,11,12.7],[70,3.14,3.65,4.25,4.88,5.83,6.78,8.05,9.55,11.7,13.7],[75,3.3,3.84,4.48,5.15,6.16,7.18,8.55,10.17,12.5,14.7],[80,3.45,4.02,4.7,5.42,6.49,7.58,9.06,10.79,13.4,15.7],[85,3.6,4.2,4.92,5.69,6.82,7.98,9.57,11.41,14.2,16.8],[90,3.75,4.38,5.14,5.96,7.15,8.38,10.08,12.04,14.9,17.7],[95,3.9,4.56,5.36,6.23,7.48,8.78,10.59,12.67,15.6,18.6],[100,4.05,4.74,5.58,6.5,7.81,9.18,11.1,13.3,16.5,19.6],[105,4.2,4.92,5.8,6.77,8.14,9.58,11.61,13.93,17.2,20.6],[110,4.35,5.1,6.02,7.04,8.47,9.99,12.12,14.56,18,21.6],[115,4.5,5.28,6.24,7.31,8.8,10.4,12.63,15.19,18.8,22.6],[120,4.65,5.46,6.46,7.58,9.13,10.81,13.14,15.87,19.5,23.6],[125,4.8,5.64,6.68,7.85,9.46,11.22,13.65,16.45,20.2,24.6],[130,4.95,5.82,6.9,8.12,9.79,11.63,14.16,17.08,21,25.5],[135,5.1,6,7.12,8.39,10.12,12.04,14.67,17.71,21.9,26.5],[140,5.25,6.18,7.34,8.66,10.45,12.45,15.18,18.34,22.7,27.5],[145,5.39,6.36,7.56,8.93,10.77,12.86,15.69,18.97,23.4,28.4],[150,5.53,6.54,7.78,9.2,11.09,13.27,16.2,19.6,24.2,29.4],[155,5.67,6.72,8,9.47,11.41,13.68,16.71,20.23,25,30.4],[160,5.81,6.9,8.22,9.74,11.73,14.09,17.22,20.86,25.6,31.3],[165,5.95,7.07,8.44,10.01,12.05,14.5,17.73,21.49,26.4,32.5],[170,6.09,7.23,8.66,10.28,12.37,14.91,18.24,22.12,27.1,33.6],[175,6.23,7.39,8.88,10.55,12.69,15.32,18.75,22.75,27.9,34.7],[180,6.37,7.55,9.1,10.82,13.01,15.73,19.26,23.38,28.5,35.4],[185,6.5,7.71,9.32,11.09,13.33,16.14,19.77,24.01,29.4,36.6],[190,6.63,7.87,9.54,11.36,13.65,16.55,20.28,24.64,30.1,37.6],[195,6.76,8.03,9.75,11.63,13.97,16.96,20.79,25.27,30.9,38.3],[200,6.89,8.19,9.96,11.9,14.3,17.4,21.3,25.9,31.8,39.5]],[[0,0.2],[0.015,0.202],[0.016,0.205],[0.017,0.207],[0.018,0.21],[0.019,0.212],[0.02,0.215],[0.021,0.217],[0.022,0.219],[0.023,0.222],[0.024,0.224],[0.025,0.226],[0.026,0.228],[0.027,0.23],[0.028,0.233],[0.029,0.235],[0.03,0.237],[0.031,0.239],[0.032,0.241],[0.033,0.243],[0.034,0.245],[0.035,0.247],[0.036,0.249],[0.037,0.25],[0.038,0.252],[0.039,0.254],[0.04,0.256],[0.041,0.258],[0.042,0.259],[0.043,0.261],[0.044,0.263],[0.045,0.265],[0.046,0.266],[0.047,0.268],[0.048,0.27],[0.049,0.271],[0.05,0.273],[0.052,0.276],[0.054,0.28],[0.056,0.283],[0.058,0.286],[0.06,0.289],[0.062,0.292],[0.064,0.295],[0.065,0.298],[0.068,0.301],[0.07,0.304],[0.072,0.307],[0.074,0.309],[0.076,0.312],[0.078,0.315],[0.08,0.318],[0.082,0.32],[0.084,0.323],[0.086,0.326],[0.088,0.328],[0.09,0.331],[0.092,0.333],[0.094,0.336],[0.096,0.338],[0.098,0.341],[0.1,0.343],[0.105,0.349],[0.11,0.355],[0.115,0.361],[0.12,0.367],[0.125,0.373],[0.13,0.378],[0.135,0.384],[0.14,0.389],[0.145,0.394],[0.15,0.399],[0.155,0.405],[0.16,0.41],[0.165,0.415],[0.17,0.42],[0.175,0.425],[0.18,0.43],[0.185,0.435],[0.19,0.439],[0.195,0.444],[0.2,0.449],[0.21,0.458],[0.22,0.467],[0.23,0.476],[0.24,0.485],[0.25,0.493],[0.26,0.502],[0.27,0.51],[0.28,0.518],[0.29,0.526],[0.3,0.534],[0.31,0.542],[0.32,0.55],[0.33,0.558],[0.34,0.565],[0.35,0.573],[0.36,0.58],[0.37,0.588],[0.38,0.595],[0.39,0.602],[0.4,0.61],[0.41,0.617],[0.42,0.624],[0.43,0.631],[0.44,0.638],[0.45,0.645],[0.46,0.652],[0.47,0.658],[0.48,0.665],[0.49,0.672],[0.5,0.678],[0.52,0.692],[0.54,0.704],[0.56,0.717],[0.58,0.73],[0.6,0.742],[0.62,0.755],[0.64,0.767],[0.66,0.779],[0.68,0.791],[0.7,0.803],[0.72,0.815],[0.74,0.826],[0.76,0.838],[0.78,0.849],[0.8,0.86],[0.82,0.872],[0.84,0.883],[0.86,0.894],[0.88,0.905],[0.9,0.916],[0.92,0.927],[0.94,0.937],[0.96,0.948],[0.98,0.959],[1,0.969],[1.05,0.995],[1.1,1.021],[1.15,1.046],[1.2,1.071],[1.25,1.096],[1.3,1.12],[1.35,1.144],[1.4,1.168],[1.45,1.191],[1.5,1.215],[1.55,1.238],[1.6,1.261],[1.65,1.283],[1.7,1.306],[1.75,1.328],[1.8,1.35],[1.85,1.372],[1.9,1.394],[1.95,1.416],[2,1.437],[2.1,1.479],[2.2,1.521],[2.3,1.563],[2.4,1.604],[2.5,1.644],[2.6,1.684],[2.7,1.724],[2.8,1.763],[2.9,1.802],[3,1.84],[3.1,1.879],[3.2,1.917],[3.3,1.954],[3.4,1.991],[3.5,2.029],[3.6,2.065],[3.7,2.102],[3.8,2.138],[3.9,2.174],[4,2.21],[4.1,2.246],[4.2,2.281],[4.3,2.317],[4.4,2.352],[4.5,2.386],[4.6,2.421],[4.7,2.456],[4.8,2.49],[4.9,2.524],[5,2.558],[5.1,2.592],[5.2,2.626],[5.3,2.66],[5.4,2.693],[5.5,2.726],[5.6,2.76],[5.7,2.793],[5.8,2.826],[5.9,2.858],[6,2.891],[6.1,2.924],[6.2,2.956],[6.3,2.989],[6.4,3.021],[6.5,3.053],[6.6,3.085],[6.7,3.117],[6.8,3.149],[6.9,3.181],[7,3.212],[7.1,3.244],[7.2,3.275],[7.3,3.307],[7.4,3.338],[7.5,3.369],[7.6,3.4],[7.7,3.431],[7.8,3.462],[7.9,3.493],[8,3.524],[8.1,3.555],[8.2,3.585],[8.3,3.616],[8.4,3.646],[8.5,3.677],[8.6,3.707],[8.7,3.738],[8.8,3.768],[8.9,3.798],[9,3.828],[9.1,3.858],[9.2,3.888],[9.3,3.918],[9.4,3.948],[9.5,3.978],[9.6,4.008],[9.7,4.037],[9.8,4.067],[9.9,4.097],[10,4.126],[10.2,4.185],[10.4,4.244],[10.6,4.302],[10.8,4.361],[11,4.419],[11.2,4.477],[11.4,4.534],[11.6,4.592],[11.8,4.649],[12,4.707],[12.2,4.764],[12.4,4.82],[12.6,4.877],[12.8,4.934],[13,4.99],[13.2,5.047],[13.4,5.103],[13.6,5.159],[13.8,5.215],[14,5.27],[14.2,5.326],[14.4,5.382],[14.6,5.437],[14.8,5.492],[15,5.547],[15.2,5.602],[15.4,5.657],[15.6,5.712],[15.8,5.767],[16,5.821],[16.2,5.876],[16.4,5.93],[16.6,5.984],[16.8,6.039],[17,6.093],[17.2,6.147],[17.4,6.201],[17.6,6.254],[17.8,6.308],[18,6.362],[18.2,6.415],[18.4,6.469],[18.6,6.522],[18.8,6.575],[19,6.629],[19.2,6.682],[19.4,6.734],[19.6,6.788],[19.8,6.84],[20,6.893],[21,7.156],[21.5,7.287],[22,7.417],[22.5,7.547],[23,7.677],[23.5,7.806],[24,7.935],[24.5,8.064],[25,8.192],[25.5,8.32],[26,8.447],[26.5,8.575],[27,8.701],[27.5,8.828],[28,8.955],[28.5,9.081],[29,9.207],[29.5,9.332],[30,9.457],[30.5,9.583],[31,9.707],[31.5,9.832],[32,9.957],[32.5,10.08],[33,10.2],[33.5,10.33],[34,10.45],[34.5,10.58],[35,10.7],[35.5,10.82],[36,10.94],[36.5,11.07],[37.5,11.31],[38,11.43],[38.5,11.56],[39,11.68],[39.5,11.8],[40,11.92],[40.5,12.04],[41,12.16],[41.5,12.28],[42,12.41],[42.5,12.53],[43,12.65],[43.5,12.77],[44,12.89],[44.5,13.01],[45,13.13],[45.5,13.25],[46,13.37],[46.5,13.49],[47,13.61],[47.5,13.73],[48,13.85],[48.5,13.97],[49,14.09],[49.5,14.2],[50,14.32],[51,14.56],[52,14.8],[53,15.04],[54,15.27],[55,15.51],[56,15.74],[57,15.98],[58,16.22],[59,16.45],[60,16.69],[61,16.92],[62,17.15],[63,17.39],[64,17.62],[65,17.85],[66,18.09],[67,18.32],[68,18.55],[69,18.79],[70,19.02],[71,19.25],[72,19.48],[73,19.71],[74,19.94],[75,20.18],[76,20.41],[77,20.64],[78,20.87],[79,21.1],[80,21.33]]];
function alphaLookup(n,p){
 if(!Number.isInteger(n)||n<2||p<=0||p>1||!Number.isFinite(p))return null;
 let estimated=false;
 function at(rows,x){
  let j=rows.findIndex(r=>r[0]>=x);
  if(j<0||x<rows[0][0])return null;
  let [b,y]=rows[j];if(x===b)return y;
  estimated=true;
  let [a,z]=rows[j-1];return z+(y-z)*(x-a)/(b-a)
 }
 const np=Number((n*p).toPrecision(13)),one=p>.1&&n<=200;
 let alpha;
 if(one){
  if(p>.8)return null;
  const pp=[.1,.125,.16,.2,.25,.316,.4,.5,.63,.8];
  alpha=at(b1.map(row=>[row[0],at(pp.map((x,j)=>[x,row[j+1]]),p)]),n)
 }else alpha=np<.015?.2:at(b2,np);
 return alpha===null?null:{alpha,estimated,np,table:one?'Б.1':'Б.2'}
}
const types=['Квартира|Apartment','Офис, учебный класс|Office or classroom','Читальный зал|Reading room','Торговый, выставочный зал|Retail or exhibition hall','Задать вручную|Manual'];
const water=specs[3],floor=specs[5],oldWater=water[7];
water[5]=[['Расход q₀ по п. 5.2|Design q₀ per §5.2','л/с',.2],['Наибольший расход прибора|Largest fixture flow','л/с',.25],['Число приборов N|Number of fixtures N','',20],['Вероятность P, доля|Probability P, fraction','',.05],['Выбор α|Select α','',0,['Автоматически|Automatic','Вручную|Manual']],['Коэффициент α|Coefficient α','',.969]];
water[6]='Концевой участок. Задайте P долей единицы. При P > 0,1 и N ≤ 200 применяется Б.1, иначе Б.2. Справочник Б.1 охватывает N от 2 до 200 и P до 0,8, Б.2 — NP до 80. Для промежуточных значений используется оценочная линейная интерполяция. Пожарный расход исключён.|Terminal section. Enter P as a fraction. B.1 applies for P > 0.1 and N ≤ 200, otherwise B.2. B.1 covers N 2–200 and P up to 0.8, B.2 covers NP up to 80. Intermediate values use estimated linear interpolation. Fire flow excluded.';
water[7]=(q,m,n,p,mode,manual)=>{
 if(!Number.isInteger(n)||p>1||n<1)return tr('Проверьте N и P. Вероятность задайте от 0 до 1.|Check N and P. Enter P as a fraction up to 1.');
 let a=mode?null:alphaLookup(n,p);
 if(!mode&&!a)return tr('Вне справочника. Проверьте СП и задайте α вручную.|Outside lookup range. Check the code and enter α manually.');
 let k=mode?manual:a.alpha,r=oldWater(q,k,m);r[2]=(mode?tr('Ручной ввод|Manual entry'):tr('Таблица |Table ')+a.table+(a.estimated?tr(' · интерполяция| · interpolated'):''))+' · NP = '+fmt(n*p)+' · α = '+fmt(k)+'. '+r[2];return r
};
floor[5]=[['Грузовая площадь A|Tributary area A','м²',20],['Помещение|Room','',0,types],['Нагрузка pₙ|Live load pₙ','кПа',1.5]];
floor[6]='СП 20.13330.2016, таблица 8.3, позиции 1, 2, 4а и 4г. Указаны минимумы. Вручную можно задать проектную нагрузку. Учтена одна временная нагрузка без снижения. Постоянные нагрузки, перегородки, оборудование и сочетания не включены.|SP 20.13330.2016, Table 8.3, items 1, 2, 4a and 4d. Presets are minimum values. Check manual loads separately. Single unreduced variable action only. Excludes dead loads, partitions, equipment and combinations.';
floor[7]=(a,t,p)=>{
 let f=p<2?1.3:1.2;
 return [['Расчётная нагрузка|Design pressure',p*f,'кПа'],['Итого на площадь|Resultant force',p*f*a,'кН'],tr(t===4?'Ручной ввод, проверьте минимум по СП.|Manual entry, verify minimum.':'Таблица 8.3, поз. |Table 8.3, item ')+(t===4?'':['1','2','4а','4г'][t])+'. γf = '+fmt(f)+' · '+fmt(p)+' × '+fmt(f)+' × '+fmt(a)+' = '+fmt(a*p*f)+' '+unit('кН')+'.']
};
const fixtures=[['Вручную|Manual',0],['Умывальник с краном|Washbasin with tap',.1],['Мойка со смесителем|Mixer sink',.12],['Ванна со смесителем|Bath with mixer',.25],['Душевая кабина с поддоном|Shower with tray',.12],['Унитаз с бачком|WC with cistern',.1],['Мойка общепита|Catering sink',.3]];
function directory(i){
 if(i===12)return '<label>'+tr('Прибор с наибольшим общим расходом · А.1|Highest total flow fixture · A.1')+'<select id="fixture" class="preset">'+fixtures.map(([s,v],j)=>'<option value="'+j+'">'+tr(s)+(j?' · '+fmt(v)+' '+unit('л/с'):'')+'</option>').join('')+'</select></label><p class="guide">'+tr('Справочник задаёт только максимум для суммарного расхода. Для ХВС и ГВС введите нужное значение вручную.|Sets the total-flow maximum only. For cold or hot water use manual input.')+'</p>';
 return ''
}

function specBody(i){
 let a=specs[i-9];
 return '<div class="work special"><div class="inputs"><small>'+tr('Исходные данные|Inputs')+'</small>'+directory(i)+a[5].map(([label,u,d,options],j)=>'<label>'+tr(label)+(options?'<select class="parameter">'+options.map((x,k)=>'<option value="'+(typeof x==='string'?k:x)+'" '+((typeof x==='string'?k:x)===d?'selected':'')+'>'+labelOption(x)+' '+unit(u)+'</option>').join('')+'</select>':'<div class="field"><input class="parameter" inputmode="decimal" value="'+fieldNumber(d)+'"><span>'+unit(u)+'</span></div>')+'</label>').join('')+'<button id="reset">↺ '+tr('Сбросить пример|Reset example')+'</button></div><div class="output"><div class="codebox"><small>'+tr(a[3])+'</small><div class="formula">'+tr(a[4])+'</div><p id="context"></p></div><div id="res" aria-live="polite"></div></div></div><section>'+tr(a[6])+'<p>'+(i<15?tr('Пример ввода. Уточните исходные данные и применимую редакцию СП для объекта.|Example inputs. Confirm project values and applicable code edition.'):'')+'</p></section><div class="actions"><button id="print" class="primary">'+tr('Скачать PDF|Download PDF')+'</button><a href="'+link('s',a[2])+'">'+tr(services[a[2]][1])+' →</a></div>'
}
function specRun(i,$){
 const a=specs[i-9],fs=Array.from(document.querySelectorAll('.parameter'));
 let args;
 function refresh(){
  let vals=fs.map(f=>{let s=f.value.trim().replace(',','.');return /^-?\d+(?:\.\d+)?$/.test(s)?Number(s):NaN});
  if(i===14){
 let k=vals[1];fs[2].readOnly=k!==4;if(k!==4){vals[2]=[1.5,2,2,4][k];fs[2].value=fmt(vals[2])}
 }
 if(i===12){
 const preset=Number($('fixture').value)||0;
 fs[1].readOnly=!!preset;if(preset){vals[1]=fixtures[preset][1];fs[1].value=fmt(vals[1])}
 fs[5].readOnly=vals[4]===0;
 if(fs[5].readOnly){let auto=alphaLookup(vals[2],vals[3]);vals[5]=auto?auto.alpha:1;fs[5].value=auto?fmt(auto.alpha):''}
 }
 let valid=vals.every((x,j)=>Number.isFinite(x)&&Math.abs(x)<=1e8&&(i===10&&j>=3?x>=-273.15:(i===11&&j>=3||i===12&&j===4||i===14&&j===1||i===17||i===18&&j===4||i===23&&j===3)?x>=0:x>0));
  let r=valid?a[7](...vals):tr('Проверьте исходные данные и знаки величин.|Check the input values and signs.');
  if(typeof r!=='string'&&[r[0],r[1]].some(v=>!Number.isFinite(v[1])))r=tr('Значения вне диапазона.|Values outside range.');
  if(i===12&&typeof r!=='string'&&Number($('fixture').value)>0)r[2]+=' · '+tr(fixtures[Number($('fixture').value)][0])+' (А.1)';
  const ok=typeof r!=='string';
  $('print').disabled=!ok;$('context').textContent=ok?r[2]:r;
  let results=ok?r.slice(0,2).map(([name,value,u])=>[tr(name),fmt(value)+' '+unit(u)]):[];
  $('res').innerHTML=ok?results.map(([name,value])=>'<div>'+name+'<strong>'+value+'</strong></div>').join(''):'—';
  args=ok?[i,a[5].map(([label,u,d,opts],j)=>[tr(label),opts&&typeof opts[0]==='string'?tr(opts[vals[j]]):fmt(vals[j])+' '+unit(u)]),results,[tr(a[3]),tr(a[4]),r[2],tr(a[6]),i<15?tr('Проверьте применимость редакции СП для проекта.|Verify the applicable code edition.'):'']]:null
 }
 if(i===12)$('fixture').onchange=refresh;
 fs.forEach(f=>{f.oninput=refresh;f.onchange=refresh});$('reset').onclick=()=>{if(i===12)$('fixture').value='0';fs.forEach((f,j)=>f.value=a[5][j][3]?String(a[5][j][2]):fieldNumber(a[5][j][2]));refresh()};$('print').onclick=()=>{if(args)download(...args)};$('pick').onchange=e=>location.href=e.target.value;refresh()
}

services.push(['estimates','Сметное дело|Cost estimating',"Составляем и проверяем сметы на капитальный ремонт, инженерные системы и вертикальный транспорт. Сверяем объёмы с чертежами, проверяем обоснование цен и вносим изменения по замечаниям экспертизы.|We prepare and review estimates for major repairs, building services and vertical transport. We check quantities against drawings, verify pricing evidence and revise estimates in response to review comments.",'','','','','',[]]);
const estimatePage=[];
function render(k,i){
 let t=tools[i]||tools[0],s=services[i],is=k==='s',all=k==='all';
 let alt=integrated?(lang?'/':'/en/')+(is?'services/'+s[0]+'/':'calc/'+(t[0]+'/')):'#'+(lang?'':'en/')+k+(i??'');
 let header='<header><a class="brand" href="'+(integrated?base():link('c',0))+'">'+logo+'</a><nav><a href="'+base()+'calc/'+'" class="'+(!is&&!all?'active':'')+'">PAR.CALC</a><a href="'+link('all')+'" class="'+(is||all?'active':'')+'">'+tr('Услуги|Services')+'</a><a href="'+alt+'">'+(lang?'RU':'EN')+'</a></nav></header>';
 const list=services.map((a,n)=>'<a class="row '+(is&&i===n?'current':'')+'" href="'+link('s',n)+'"><em>'+num(n)+'</em>'+tr(a[1])+'</a>').join('');
 let body='';
 if(is||all){
 let a=is?s:services[0];
 body='<aside><small>'+tr('Направления|Services')+'</small>'+list+'</aside><article><small>PAR / '+tr('Услуги|Services')+'</small><h1>'+tr(is?a[1]:'Инженерные услуги|Engineering services')+'</h1>';
 if(all)body+='<div class="cards">'+services.map((v,n)=>'<a href="'+link('s',n)+'"><h3>'+tr(v[1])+' →</h3>'+tr(v[2])+'</a>').join('')+'</div>';
 else if(i===6)body+=estimatePage[lang].replace(/^[\s\S]*?<\/h1>/,'');
 else body+='<p class="lead">'+tr(a[2])+'</p>'+['Что прислать|What to send','Как пройдёт работа|Our approach','Что вы получите|Deliverables'].map((h,n)=>'<section><h3>'+tr(h)+'</h3>'+tr(a[n+3])+'</section>').join('')+'<section><h3>'+tr(a[6])+'</h3>'+tr(a[7])+'</section><small>PAR.CALC</small><div class="related">'+a[8].map(n=>'<a href="'+link('c',n)+'">'+tr(tools[n][1])+' →</a>').join('')+'</div><a class="primary" href="mailto:i@prej.ru?subject='+encodeURIComponent(tr(a[1]))+'">'+tr('Обсудить проект|Discuss a project')+' →</a>';
 body+='</article>';
 }else{
 const indexes=t.length>17?[4,7,17]:[4,7];
 body='<aside><div class="mark">PAR<span>.</span>CALC</div>'+groups.map((g,n)=>'<small>'+tr(g)+'</small>'+tools.map((u,j)=>u[2]===n?'<a href="'+link('c',j)+'" class="row '+(j===i?'current':'')+'"><em>'+num(j)+'</em>'+tr(u[1])+'</a>':'').join('')).join('')+'</aside><article><small>'+tr(groups[t[2]])+' &nbsp; / &nbsp; '+num(i)+' — '+tools.length+'</small><h1>'+tr(t[1])+'</h1><select aria-label="PAR.CALC" id="pick">'+tools.map((u,n)=>'<option value="'+link('c',n)+'" '+(n===i?'selected':'')+'>'+num(n)+' · '+tr(u[1])+'</option>').join('')+'</select>';if(i>=9)body+=specBody(i)+'</article>';else body+='<div class="work"><div class="inputs"><small>'+tr('Исходные данные|Inputs')+'</small>'+indexes.map(j=>'<label>'+tr(t[j])+'<div class="field"><input autocomplete="off" inputmode="decimal" value="'+String(t[j+2]).replace('.',lang?'.':',')+'"><span>'+unit(t[j+1])+'</span></div></label>').join('')+'<button id="reset">↺ &nbsp;'+tr('Сбросить пример|Reset example')+'</button></div><div class="output"><div id="scheme"></div><div id="res" aria-live="polite"></div></div></div><section class="method"><small>'+tr('Метод расчёта|Method')+'</small><div class="formula">'+t[14]+'</div>'+tr(t[15])+'</section><div class="actions"><button id="print" class="primary">'+tr('Скачать PDF|Download PDF')+'</button><a href="'+link('s',t[3])+'">'+tr(services[t[3]][1])+' →</a></div></article>'
 }
 if(!is&&!all&&(i===7||i===8)){
 if(i===8)body=body.replace('<button id="reset">','<label>'+tr('Номинальная нагрузка|Rated load')+'<div class="field"><input inputmode="decimal" value="630"><span>'+unit('кг')+'</span></div></label><button id="reset">');
 body=body.replace('<section class="method">','<div id="norm"></div><section class="method">')
 }
 body=body.replace('</article>','<div class="par-enquiry"><a href="https://t.me/bim_pablo">'+tr('Обсудить расчёт с Павлом|Discuss with Pavel')+' →</a> · <a href="mailto:i@prej.ru?subject='+encodeURIComponent(tr(t[1]))+'">i@prej.ru</a></div></article>');
 document.getElementById('app').innerHTML=(integrated?'':header)+'<main>'+body+'</main><footer>© PAR.BIM &nbsp; / &nbsp; '+tr('Предварительные расчёты|Preliminary calculations')+'<a href="mailto:i@prej.ru">i@prej.ru</a></footer>';

 if(is||all)return;
 const $=id=>document.getElementById(id),fields=Array.from(document.querySelectorAll('input'));
 if(i>=9){specRun(i,$);return}
 let exportArgs;
 function update(){
 let v=fields.map(f=>f.value.trim().replace(',','.')),ans=solve(i,v);
 let note='';
 if(i===7||i===8){
 note=ans?standard(i,v.map(Number),Number(v[2])):'';
 $('norm').innerHTML=note?note+' <a target="_blank" rel="noopener" href="https://normadocs.ru/gost_'+(i===7?'19903-2015':'33984.1-2023')+'">'+tr('Текст ГОСТ|Standard')+' →</a>':'';
 }
 if(i===8&&!(+v[2]>=100&&+v[2]<=2500))ans=null;
 exportArgs=ans?[i,v.map((x,j)=>{let n=[4,7,17][j];return i===8&&j===2?[tr('Номинальная нагрузка|Rated load'),x+' '+unit('кг')]:[tr(t[n]),x+' '+unit(t[n+1])]}),ans.map((a,n)=>[tr(t[10+2*n]),fmt(a)+' '+unit(t[11+2*n])]),[t[14],tr(t[15]),note].filter(Boolean)]:null;
 $('print').disabled=!ans;
 $('scheme').innerHTML=ans?diagram(i,v.map(Number)):'';
 $('res').innerHTML=ans?ans.map((a,n)=>'<div>'+tr(t[10+2*n])+'<strong>'+fmt(a)+' <i>'+unit(t[11+2*n])+'</i></strong></div>').join(''):'<p role="alert">'+tr('Проверьте значения. Используйте положительные числа до 100 000 000.|Check inputs. Use positive numbers up to 100,000,000.')+(i===0?tr(' Угол до 90° включительно.| Maximum angle is 90°.'):'')+'</p>';
 }
 fields.forEach(f=>f.oninput=update);$('reset').onclick=()=>{fields.forEach(f=>f.value=f.defaultValue);update()};$('print').onclick=()=>{if(exportArgs)download(...exportArgs)};$('pick').onchange=e=>location.href=e.target.value;update()
}

function standard(i,v,q){
 if(i===8){
 const rows=[[100,.37],[180,.58],[225,.7],[300,.9],[400,1.17],[450,1.3],[525,1.45],[600,1.6],[630,1.66],[675,1.75],[750,1.9],[800,2],[825,2.05],[900,2.2],[975,2.35],[1000,2.4],[1050,2.5],[1200,2.8],[1250,2.9],[1275,2.95],[1350,3.1],[1425,3.25],[1500,3.4],[1600,3.56],[2000,4.2],[2500,5]];
 if(!(q>=100&&q<=2500))return tr('Введите нагрузку от 100 до 2500 кг.|Enter a rated load from 100 to 2500 kg.');
 const j=rows.findIndex(r=>r[0]>=q),[x,y]=rows[j],[a,b]=rows[j-1]||[0,0],limit=b+(y-b)*(q-a)/(x-a),delta=+(limit-v[0]*v[1]/1e6).toFixed(10);
 return tr('ГОСТ 33984.1-2023, п. 5.4.2.1, табл. 6|GOST 33984.1-2023, §5.4.2.1, Table 6')+' · '+fmt(q)+' '+unit('кг')+' → '+fmt(limit)+' '+unit('м²')+'. '+tr(delta<0?'Превышение табличного значения |Above table value by ':delta>0?'Ниже табличного значения на |Below table value by ':'Равно значению таблицы.|At table value.')+(delta?fmt(Math.abs(delta))+' '+unit('м²')+'. ':' ')+tr('Пассажирский лифт самостоятельного пользования, общий случай. Для промежуточных нагрузок применена линейная интерполяция. Превышение требует отдельной проверки условий для электрического лифта. Это не заключение о соответствии.|General case for self-service passenger lifts. Linear interpolation between ratings. For electric lifts above the table value, assess special conditions separately. This is not a compliance certificate.');
 }
 let [l,w,t]=v,k=[750,1000,1500,2000].findIndex(x=>w<=x);
 if(w<500||k<0||t<=3.9||t>12.7)return tr('Табличный расчёт доступен при ширине 500–2000 мм и толщине свыше 3,9 до 12,7 мм включительно.|Table calculation covers widths 500–2000 mm and thickness above 3.9 up to 12.7 mm.');
 const r=t<=5.5?0:t<=7.5?1:t<=10?2:3;
 let lo=t-[[.4,.4,.5,.5],[.5,.6,.6,.6],[.8,.8,.8,.8],[.8,.8,.8,.8]][r][k],hi=t+[[.2,.3,.3,.4],[.1,.2,.25,.4],[.1,.2,.3,.35],[.2,.2,.3,.4]][r][k];
 return tr('ГОСТ 19903-2015, табл. 3 · горячекатаный прокат, нормальная точность Б|GOST 19903-2015, Table 3 · hot-rolled steel, normal accuracy Б')+' · '+fmt(lo)+'–'+fmt(hi)+' '+unit('мм')+' → '+fmt(l*w*lo*7850/1e9)+'–'+fmt(l*w*hi*7850/1e9)+' '+unit('кг')+'. '+tr('Учитывается только допуск толщины при заданной ширине исходного проката. Длина, ширина и плотность фиксированы. Диапазон массы расчётный.|Only thickness tolerance at the original rolled width is considered. Length, width and density are fixed. The mass range is an estimate.');
}
function pdfBytes(canvas){
 const jpg=atob(canvas.toDataURL('image/jpeg',.95).split(',')[1]);
 let s='%PDF-1.4\n%',off=[0];s+='\xE2\xE3\xCF\xD3\n';
 function obj(x){off.push(s.length);s+=(off.length-1)+' 0 obj\n'+x+'\nendobj\n'}
 obj('<< /Type /Catalog /Pages 2 0 R >>');obj('<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im 4 0 R >> >> /Contents 5 0 R >>');
 obj('<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n'+jpg+'\nendstream');
 let cmd='q 595 0 0 842 0 0 cm /Im Do Q\n';obj('<< /Length '+cmd.length+' >>\nstream\n'+cmd+'endstream');
 let at=s.length;s+='xref\n0 6\n0000000000 65535 f \n'+off.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+at+'\n%%EOF\n';
 return Uint8Array.from(s,c=>c.charCodeAt(0))
}
function report(i,inputs,results,notes){
 const c=document.createElement('canvas');c.width=1785;c.height=2526;
 const g=c.getContext('2d');g.scale(1.5,1.5);let navy='#102438',gold='#d7bb79',green='#21665f';
 function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function text(s,x,y,size,color=navy,weight=400,width=1020){g.fillStyle=color;g.font=weight+' '+size+'px Arial, sans-serif';g.fillText(s,x,y,width)}
 box(0,0,1190,1684,'white');box(0,0,1190,140,navy);text('PAR.CALC',76,91,54,gold,700);text('PAR.BIM    /    '+new Date().toLocaleDateString(lang?'en-GB':'ru-RU'),770,86,26,'white');
 text(num(i)+'    '+tr(tools[i][1]),76,228,52,navy,700);
 text(tr('ИСХОДНЫЕ ДАННЫЕ|INPUTS'),76,308,22,green,700);
 inputs.forEach(([a,b],n)=>{let y=350+n*(inputs.length>3?42:53);text(a,76,y,29,navy,400,602);text(b,715,y,29,navy,700,390)});
 const extra=Math.max(0,inputs.length-3)*34;box(76,510+extra,1038,140,navy);results.forEach(([a,b],n)=>{text(a,104+510*n,557+extra,24,'white',400,465);text(b,104+510*n,617+extra,38,gold,700,470)});
 let y=708+extra;
 for(let note of notes){
 let line='';for(let word of note.split(' ')){g.font='25px Arial, sans-serif';if(g.measureText(line+' '+word).width>1015){text(line,76,y,25);y+=35;line=''}line+=(line?' ':'')+word}text(line,76,y,25);y+=54}
 box(76,1568,1038,2,gold);text(tr('Предварительный расчёт   /   parbim.ru|Preliminary calculation   /   parbim.ru'),76,1623,25);text('1 / 1',1040,1623,25);
 return pdfBytes(c)
}
function download(i,...args){
 const url=URL.createObjectURL(new Blob([report(i,...args)],{type:'application/pdf'})),a=document.createElement('a');
 a.href=url;a.download='PAR.CALC_'+tools[i][0]+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}

integrated = true;
lang = +(document.documentElement.lang === 'en');
const slug = document.documentElement.dataset.calc || location.pathname.split('/').filter(x => x && x !== 'index.html').pop();
const pageIndex = tools.findIndex(t => t[0] === slug);
if (pageIndex >= 0) {
  render('c', pageIndex);
  // Capture the default solution once. The live result changes independently.
  const example = document.createElement('section');
  example.className = 'worked-example';
  const heading = document.createElement('h2');
  heading.textContent = tr('Пример расчёта|Worked example');
  example.append(heading);
  const values = Array.from(document.querySelectorAll('.inputs label'), label => {
    const field = label.querySelector('input,select');
    const value = field.selectedOptions ? field.selectedOptions[0].textContent : field.value + ' ' + label.querySelector('span').textContent;
    return label.firstChild.textContent.trim() + ' — ' + value.trim();
  });
  const result = Array.from(document.querySelectorAll('#res > div'), row =>
    row.firstChild.textContent.trim() + ' — ' + row.querySelector('strong').textContent.trim()
  );
  const substitutions = {
    offset: 'L = 300 / sin 45°',
    slope: 'Δh = 10 × 12 × 2',
    opening: 'D = 110 + 2 × (20 + 25)',
    velocity: 'v = 4 × 10 / (3600 × π × 0.05²)',
    bore: 'd = 1000 × √(4 × 10 / (3600 × π × 1.5))',
    volume: 'V = π × 0.08² × 25 × 1000 / 4',
    surface: 'S = π × 108 × 20 / 1000',
    plate: 'm = 2000 × 1000 × 8 × 7850 / 10⁹',
    cabin: 'S = 1100 × 1400 / 10⁶',
    lifts: '520 ' + unit('м²') + ' ≤ 600 ' + unit('м²') + ' · N',
    insulation: 'δ = 54 × (exp(2π × 0.045 × 0.25 × (95 − 40) / (40 − 20)) − 1)',
    heating: 'v = 4 × 2 / (3600 × π × 0.032²)',
    water: '5 × 0.2 × 0.969 > 0.25',
    beam: 'σ = 1000 × 24 / 140',
    loads: 'p = 1.3 × 1.5',
    'heat-flow': 'Q = 3600 × 209 / (4.18 × 20 × 1000)',
    'heat-load': 'P = 9 × 1000 × 4.18 × 20 / 3600',
    'heat-units': '1163 ' + unit('кВт') + ' / 1163',
    'friction-loss': 'Δp = (0.025 × 20 / 0.05 + 2) × 1000 × 1² / (2 × 1000)',
    'pump-power': 'Pₑ = 1000 × 9.80665 × 9 × 20 / (3600000 × 0.7)',
    'expansion-volume': 'ΔV = 1500 × (998 / 972 − 1)',
    'tube-mass': 'm = (100 × 60 − 92 × 52) × 12 × 7850 / 10⁶',
    rebar: 'm = π × 0.012² × 6 × 20 × 7850 / 4',
    concrete: 'V = (6 × 3 × 0.2 − 0.1) × 3',
    shaft: 'S = 2000 × 2200 / 10⁶'
  };
  const expression = substitutions[slug].replaceAll('.',lang?'.':',');
  const equation = expression + ' → ' + document.querySelector('#res strong').textContent.trim();
  for (const lines of [values, [equation], result]) {
    const p = document.createElement('p');
    p.textContent = lines.join(' · ');
    example.append(p);
  }
  document.querySelector('article .actions').after(example);
}
})();
