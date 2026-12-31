// Period guide cards.
//
// Each period pairs a dynasty-level date range with the capitals that were
// in use inside it, the events this project has recorded for that span, and
// a statement about what the map does and does not claim.
//
// The data lives in dist/data/periods.json, built by atlas-tools/build_periods.py.

let periodData=null, periodPromise=null;

export function loadPeriods(){
  if(periodData)return Promise.resolve(periodData);
  if(!periodPromise){
    periodPromise=fetch("data/periods.json")
      .then(r=>{if(!r.ok)throw Error(r.status);return r.json()})
      .then(doc=>{
        periodData=doc.periods||[];
        return periodData;
      })
      .catch(()=>{
        periodData=[];
        return periodData;
      });
  }
  return periodPromise;
}

// The period a given year falls in, if any.
export function periodAt(year,list){
  const rows=list||periodData||[];
  return rows.find(p=>year>=p.fromYear&&year<=p.toYear);
}

// Capitals of a period that were in use in the given year.
export function capitalsOf(period,year){
  if(!period?.capitals?.length)return [];
  if(year===undefined||year===null)return period.capitals;
  return period.capitals.filter(c=>c.spans?.some(([from,to])=>year>=from&&year<=to));
}
