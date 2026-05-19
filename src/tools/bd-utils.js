const database = () => {
    const currentDb = localStorage.getItem('database');
    const availableDbs = [
        {
            name: 'PRODUAT',
            id: 1,
        },
        {
            name: 'SANAUAT',
            id: 8,
        },
        {
            name: 'OKIUAT',
            id: 11,
        },
        {
            name: 'PRODDEV',
            id: 1,
        },
        {
            name: 'HPROD',
            id: 1,
        },
    ];
    const dbId = availableDbs.filter((element) => currentDb === element.name);
    if (!dbId.length) throw Error('Db not mapped');
    if (dbId.length > 1) throw Error('Too many values mapped');
    return dbId[0].id;
};

export default database;
