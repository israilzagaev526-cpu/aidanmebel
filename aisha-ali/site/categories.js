// Порядок используется в витрине и в окне примерки.
export const categories=[
 ['Диваны',/^Диван /,'three-seat sofa, matching arms, cushions and legs'],
 ['Кресла',/^Кресло /,'single upholstered armchair, with its original backrest and armrests'],
 ['Комплекты',/^Набор мягкой/,'living room seating set including the sofa and matching armchairs, arranged as a group'],
 ['Кровати',/^Кровать /,'bed with its exact headboard, upholstery, footboard, frame and legs. Position the headboard against a wall, add a mattress and simple bedding. Replace any existing bed, leave only one bed in the room'],
 ['Спальные гарнитуры',/^Спальня /,'matching bedroom furniture set, centered on the bed with its headboard, bedside tables and matching storage furniture. Replace existing bedroom furniture'],
 ['Шкафы',/^Шкаф /,'wardrobe against a wall, preserving door count and handles'],
 ['Шкафы-купе',/^Шкаф-купе/,'sliding-door wardrobe against a wall'],
 ['Тумбы',/^Тумба /,'bedside table by the bed or wall'],
 ['Комоды',/^Комод /,'chest of drawers against a wall, including its mirror if shown'],
 ['Туалетные столики',/^Туалетный /,'dressing table with mirror and matching seat'],
 ['Зеркала',/^Зеркало /,'framed mirror mounted on a wall, reflecting this room'],
 ['Банкетки',/^Банкетка /,'upholstered bench'],
 ['Столы',/^Стол /,'dining table'],
 ['Стулья',/^Стул /,'single dining chair'],
 ['Обеденные группы',/^Набор стол/,'dining set with table and matching chairs'],
 ['Гостиные',/^Гостиная /,'living room wall unit with matching cabinets'],
 ['ТВ-тумбы',/^ТВ /,'TV console against a wall'],
 ['Витрины',/^Витрина /,'glass display cabinet by a wall'],
 ['Пеналы',/^Пенал/,'tall narrow storage cabinet or matching pair as shown'],
 ['Кухонные гарнитуры',/^(Кухонный гарнитур|Набор кухонный)/,'fitted kitchen cabinetry along the wall with matching countertop, replacing existing cabinetry'],
 ['Кухонные острова',/^Кухонный остров/,'kitchen island in the open central floor area'],
 ['Кухонные пеналы',/^Кухонный пенал/,'tall kitchen cabinet by a wall'],
 ['Антресоли',/^Кухонная антресоль/,'overhead cabinet mounted above kitchen cabinets'],
 ['Основания кроватей',/^Ортопедическое/,'slatted bed foundation without a mattress'],
 ['Декор изголовья',/^Декор /,'headboard decoration mounted above the bed'],
 ['Наполнение шкафов',/^Каркас/,'open wardrobe interior shelving unit'],
 ['Опоры',/^Опора /,'pair of kitchen cabinet portal supports']
]
export const categoryOf=p=>categories.findIndex(([,pattern])=>pattern.test(p.name))+1
export const categoryOptions=(selected=0)=>['Все категории',...categories.map(c=>c[0])].map((name,i)=>
 '<option value="'+i+'"'+(i===selected?' selected':'')+'>'+name+'</option>').join('')
