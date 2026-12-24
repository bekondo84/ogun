export const MAX_FILE_SIZE = 50

/**
 * Convert the base java type to corresponding java type
 * @param {*} type 
 * @returns 
 */
export const getColumnType = (type) => {
    var coltype = type
      if (type === 'int') {
          coltype = 'java.lang.Integer'
      } else if (type == 'float') {
        coltype = 'java.lang.Float'
      } else if (type == 'short') {
        coltype = 'java.lang.Short'
      }  else if (type == 'double') {
        coltype = 'java.lang.Double'
      }  else if (type == 'long') {
        coltype = 'java.lang.Long'
      } else if (type == 'string') {
        coltype = 'java.lang.String'
      }
      return coltype;
}

/**
 * Extract the value 
 * @param {*} item 
 * @param {*} field 
 * @returns 
 */
const extractFieldValue = (item, field) => {

    if (item == null) {
        return null;
    }
    var fieldpath = field.split('.')
    var value = item
    for (var path in fieldpath) {
        let fieldname = fieldpath[path]
       if (value[fieldname] == null)
         return null
       value = value[fieldname]
    }
    return value
}
/**
 * 
 * @param {*} item 
 * @param {*} field 
 */
export const extractValue = (item, filter) => {
      if (filter.nature == 'value') {
        return filter.source
      } else if (filter.nature == 'field') {
         return extractFieldValue(item, filter.source)
      }
     return  null;
}
/**
 * 
 * @param {*} filters 
 * @param {*} item 
 * @returns 
 */
export const convertFiltersToPredicats = (filters, item) => {
       //Return empty array if the filters is null or empty
       var predicats = []   
       
       if (filters != null) {
           for (var index in filters) {
               var filter = filters[index]
               let value = extractValue (item, filter)
               predicats.push({
                 fieldName: filter.target,
                 label: "" ,
                 value: value,
                 type: getColumnType(filter.type),
                 cond: filter.operator
               })               
           }
       }
       return predicats
}

/**
 * 
 * @param {*} snapshaps 
 * @param {*} title 
 * @param {*} meta 
 * @param {*} data 
 * @param {*} predicats 
 * @param {*} viewmode 
 * @param {*} metatype 
 * @returns 
 */
export const updateSystemSnapshaps = (snapshaps, title, meta, data, predicats, viewmode, metatype) => {
    var store = [...snapshaps]
    store.push({
        label: title,
        meta: meta,
        data: data,
        predicats: predicats,
        viewmode: viewmode
    })
    return store
}
/**
 * 
 * @param {*} snapshaps 
 * @returns 
 */
export const removeLastsystemSnapshaps = (snapshaps) => {
    var store = [...snapshaps]
    store.pop()
    return store
}

/**
 * 
 * @param {*} snapshaps 
 * @returns 
 */
export const refreshBreadcrumbs = (snapshaps) => {
    var breadcrumbs = []

    for (var snap in snapshaps) {
        breadcrumbs.push({
            key: snap,
            label: snapshaps[snap]?.label
        })
    }

    return breadcrumbs
}

export const refreshSnapshaps = (key, snapshaps) => {
     
    var snapshapstore = []
    for (var i = 0; i < key; i++) {
       snapshapstore.push(snapshaps[i])
    }

    return snapshapstore
}

export const extension = (file) => {
   const filename = file.name 
   const fileExtension = filename.split('.').pop().toLowerCase();
   return fileExtension
}

export const uuidFileName = (file) => {
    const filename = file.name 
    const extension = filename.split('.').pop().toLowerCase();
    const uuid = crypto.randomUUID()
    return uuid+'.'+extension
}

export const  getInitials = (fullName) => {
  if (!fullName || typeof fullName !== "string") return "";

  return fullName
    .trim()
    .split(/\s+/) // Découpe par un ou plusieurs espaces
    .map(word => word.charAt(0).toUpperCase()) // Prend la 1ère lettre de chaque mot en majuscule
    .join(""); // Rassemble le tout
}

export const compare = (value_1, value_2, criteria) => {
       // console.log('Utils.compare -------------- '+value_1+' -------- '+criteria+' ------ '+value_2)
        if (criteria === 'eq') 
            return value_1 === value_2
        else if (criteria == 'neq')
            return value_1 !== value_2
        else if (criteria == 'gt')
            return value_1 > value_2
        else if (criteria == 'ge')
            return value_1 >= value_2
        else if (criteria == 'lt')
            return value_1 < value_2
        else if (criteria == 'le')
            return value_1 <= value_2
}

export const applicableOperators = (field, t) => {
    //console.log('Utils.applicableOperators -------------- '+field) 
    
    const numericTypes = ['int', 'java.lang.Integer', 'short', 'java.lang.Short', 'long','java.lang.Long', 'float', 'java.lang.Float','double','java.lang.Double']
    if (field && field.type == 'boolean' || field.type == 'java.lang.Boolean') {
        return [
            { value: "eq", label: "=" },
            { value: "neq", label: "<>" },
            { value: "isempty", label: t('is_null_lb') },
            { value: "notempty", label: t('is_not_null_lb') },
        ];
    } else if (field && numericTypes.includes(field.type)) {
         return [
            { value: 'eq', label: "=" },
            { value: "neq", label: "<>" },
            { value: "gt", label: ">" },
            { value: "lt", label: "<" },
            { value: "ge", label: ">=" },
            { value: "le", label: "<=" },
            { value: "isempty", label: t('is_null_lb') },
            { value: "notempty", label: t('is_not_null_lb') },
        ];
    } else {
         return [
            { value: 'like', label: t('like_lb') },
            { value: 'notlike', label: t('notlike_lb') },
            { value: "eq", label: "=" },
            { value: "neq", label: "<>" },
            { value: "isempty", label: t('is_null_lb') },
            { value: "notempty", label: t('is_not_null_lb') },
        ];
    }
    return []
}

/**
 * 
 * @param {*} fecthFn 
 * @param {*} interval 
 * @returns 
 */
export const refresh = (fecthFn, interval) => {
   // console.log('--------------------- '+interval)
    if (interval && fecthFn) {
        const intervalId = setInterval(() => {
            fecthFn()
        }, interval * 1000)

        // Nettoyage de l'intervalle si le composant est démonté ou si kpiCardsMeta change
        return () => clearInterval(intervalId)
    }
}
/**
 * 
 * @param {*} columns 
 * @param {*} prefix 
 * @returns 
 */
export const getExportFields = (columns, prefix = "") => {
  const exportFields = []

  if (!Array.isArray(columns)) {
    return exportFields
  }

  for (const col of columns) {
    if (!col) continue

    const nestedColumns = col.meta?.listView?.columns

    if (!Array.isArray(nestedColumns) || nestedColumns.length === 0) {
      const key = prefix ? `${prefix}.${col.fieldName}` : col.fieldName
      exportFields.push({
        key,
        label: col.label ?? col.fieldName,
        requiredForImport: col.mandatory === true,
        defaultSelected:false,
        ...(prefix ? { group: prefix } : {}),
      })
    } else {
      const nextPrefix = prefix ? `${prefix}.${col.fieldName}` : col.fieldName
      exportFields.push(...getExportFields(nestedColumns, nextPrefix))
    }
  }

  return exportFields
}
