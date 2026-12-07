// Adicionais e geleias da página de hambúrgueres do cardápio de agosto de 2026.
export const burgerExtras = [
  {id:'blend',name:'Blend de 100 g',price:600},
  {id:'carne-seca',name:'Carne seca',price:500},
  {id:'bacon',name:'Bacon',price:350},
  {id:'catupiry',name:'Catupiry empanado',price:500},
  {id:'calabresa',name:'Calabresa',price:200},
  {id:'coalho',name:'Queijo coalho',price:400},
  {id:'mussarela',name:'Mussarela',price:200},
  {id:'ovo',name:'Ovo',price:250},
  {id:'cheddar',name:'Cheddar',price:200},
  {id:'salada',name:'Salada',price:200},
  {id:'frango',name:'Blend de frango',price:600},
  {id:'cream-cheese',name:'Cream cheese',price:150},
  {id:'banana',name:'Banana',price:200},
  {id:'cebola',name:'Cebola caramelizada',price:150},
  {id:'aneis',name:'Anéis de cebola empanada',price:150},
  {id:'lombinho',name:'Lombinho',price:400},
  {id:'picles',name:'Picles',price:400},
  {id:'geleia-pimenta',name:'Geleia de pimenta',price:0},
  {id:'geleia-amora',name:'Geleia de amora',price:0},
];
export const acceptsExtras = (product:{category:string}) => product.category === 'Hambúrgueres';
export const variantKey = (id:string, extras:string[]) => [id,...extras.toSorted()].join('+');
