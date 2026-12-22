import React, { useEffect } from "react"
import BaseInput from "@/components/widgets/form/fields/BaseInput"
import TextArea from "@/components/widgets/form/fields/TextArea"
import Selection from "@/components/widgets/form/fields/Selection"
import Toggle from "@/components/widgets/form/fields/Toggle"
import FileUpload from "@/components/widgets/form/fields/FileUpload"
import ManyToMany from "@/components/widgets/form/fields/ManyToMany"
import ManyToOne from "@/components/widgets/form/fields/ManyToOne"
import OneToMany from "@/components/widgets/form/fields/OneToMany"
import MediaField from "./fields/MediaField"
import TextAreaField from "./fields/TextAreaField"
import ImageField from "./fields/imageField"
import Combobox from "./fields/Combobox"

export default function FormField({ 
  plugin,
  field, 
  value, 
  resources,
  metadata,
  setResources,
  error, 
  onChange, 
  disabled, 
  editMode,
  hideTitle=false }) {

  /* useEffect(() => {
      console.log('-******************************************* / '+JSON.stringify(disabled)+" ----- "+field.fieldName)
  }, [field, value]) */

  const readonly = disabled || editMode == 'V' || editMode==='C' && !field?.editable || editMode == 'U' && !field?.updatable
 // console.log('-******************************************* / '+JSON.stringify(readonly)+" ----- "+field.fieldName+' ------'+editMode+' ---------- '+field?.editable+'--------'+field?.updatable)
  switch (field.widget) {
    case "text":
    case "number":    
      return <BaseInput field={field} type={field.widget} value={value} error={error} onChange={onChange} disabled={readonly} />
    
    case "password":
       return <BaseInput field={field} type='password' value='...' error={error} onChange={onChange} disabled={readonly} />
    
    case "date":
       return <BaseInput field={field} type='date' value={value && typeof value === 'string' ? value.substring(0, 16) : (value || "")} error={error} onChange={onChange} disabled={readonly} />
    
    case "datetime-local":
       return <BaseInput field={field} type='datetime-local' value={value && typeof value === 'string' ? value.substring(0, 16) : (value || "")} error={error} onChange={onChange} disabled={readonly} />

    case "time":
       return <BaseInput field={field} type='time' value={value && typeof value === 'string' ? value.substring(0, 16) : (value || "")} error={error} onChange={onChange} disabled={readonly} />

    case "textarea":
    case "editor":
    case "texteditor":
      return <TextAreaField key={field?.fieldName} field={field} value={typeof value === 'string' ? value : ""}  error={error} onChange={onChange} disabled={readonly} className="md:col-span-2" />

    case "select":
    case "manytoone":
      return <ManyToOne plugin={plugin} field={field} value={value} error={error} onChange={onChange}  disabled={readonly} />

    case "switch":
    case "checkbox":
      return <Toggle field={field} value={value} onChange={onChange} disabled={readonly} />

    case "file":
      return <FileUpload plugin={plugin} field={field} value={value} onChange={onChange} disabled={readonly} resources={resources} setResources={setResources} error={error}/>

    case "media":
      return <MediaField field={field} value={value} onChange={onChange} widthClass="w-48" heightClass="h-24" disabled={readonly} />

    case "image":
       return <ImageField field={field} value={value} onChange={onChange} widthClass="w-48" heightClass="h-24" disabled={readonly} resources={resources} setResources={setResources}/>
    
    case "manytomany":
    case "manytomanylist":
      return <ManyToMany plugin={plugin} field={field} value={value} onChange={onChange} disabled={readonly} hideTitle={hideTitle}/>

    case "onetomany":
      return <OneToMany plugin={plugin} field={field} value={value} onChange={onChange} disabled={readonly} hideTitle={hideTitle}/>
    
    case "combobox":
      return <Combobox  plugin={plugin}  metadata={metadata} field={field} value={value} onChange={onChange} disabled={readonly} error={error}/>

    default:
      return null
  }
}