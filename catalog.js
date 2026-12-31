const icons = new Map(Object.entries({
 state:['#efc686','M5 21V3m0 1q4-2 7 0t8 0v10q-4 2-8 0t-7 0'],
 war:['#e0907c','M3 3l4 1 13 16m-5-1 4-4M21 3l-4 1L4 20m1-5 4 4'],
 science:['#76ccce','M9 3h6m-5 0v7L4 19q0 2 2 2h12q2 0 2-2l-6-9V3M7 15h10'],
 reform:['#a7bd91','M4 5h10v4M4 5v16h14v-8M9 16l1-4L19 3l3 3-9 9z'],
 society:['#9ab8e3','M2 9l10-6 10 6zM6 12v6m6-6v6m6-6v6M3 21h18'],
 revolution:['#eea16d','M12 22C3 22 2 13 7 8q0 4 3 4Q8 6 14 2q-1 4 4 9c4 5 0 11-6 11z'],
 diplomacy:['#b5a4d8','M3 5h18v14H3zM3 6l9 7 9-7M3 19l6-8m6 0 6 8'],
 trade:['#e7c18c','M3 8h17l-5-5m6 13H4l5 5'],
 travel:['#82bfdf','M12 2a10 10 0 1 0 .01 0M16 8l-2 6-6 2 2-6z'],
 culture:['#dca8bc','M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14'],
 disaster:['#e6a891','M2 18l7-12 4 7 3-5 6 10zM7 10l2 2 2-2']
}));
export function decorate(row,id){
 const [color,path]=icons.get(id)||['#bccee0','M12 3l9 9-9 9-9-9z'];
 row.style.setProperty('--ink',color);
 row.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>';
}
