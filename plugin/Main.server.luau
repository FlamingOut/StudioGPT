local Http = game:GetService("HttpService")
local Tween = game:GetService("TweenService")
local RunService = game:GetService("RunService")
if RunService:IsRunning() then return end

local language=if plugin:GetSetting("Language")=="ru" then "ru" else "en"
local english={
	["Отключено"]="Disconnected",
	["Код подключения из CMD"]="Connection code from Start.cmd",
	["Код введён"]="Code entered",
	["Подключить"]="Connect",
	["Вы"]="You",
	["Ошибка"]="Error",
	["Ответы ИИ"]="AI replies",
	["Журнал"]="Log",
	["Сообщение для Codex…"]="Message Codex…",
	["Обсудить"]="Chat",
	["Создать"]="Build",
	["Отладить"]="Debug",
	["Осмотреть"]="Review",
	["Обо мне и память"]="About me & memory",
	["По умолчанию ("]="Default (",
	["По умолчанию"]="Default",
	["Авто ("]="Auto (",
	["Авто"]="Auto",
	["Модель · "]="Model · ",
	["подключите мост"]="connect the bridge",
	["уровни недоступны"]="no levels available",
	["Рассуждение · "]="Reasoning · ",
	["выбрать для следующего сообщения"]="choose for next message",
	["Навык · "]="Skill · ",
	["Войти через ChatGPT"]="Sign in with ChatGPT",
	["Отключить · "]="Disconnect · ",
	["Обо мне и память · подключите аккаунт"]="About me & memory · sign in first",
	["Максимум итераций · "]="Max iterations · ",
	["включён"]="on",
	["выключен"]="off",
	["Без запросов в Studio · "]="Skip Studio approvals · ",
	["включено"]="on",
	["выключено"]="off",
	["Автоправки сцены · "]="Auto-edit scene · ",
	["включены"]="on",
	["выключены"]="off",
	["Подробный журнал · "]="Verbose log · ",
	["Найти модель по названию или ID"]="Find a model by name or ID",
	["Назад"]="Back",
	["Авто · модель по умолчанию"]="Auto · default model",
	["\nВне стандартного списка Codex"]="\nOutside the standard Codex list",
	["Модели не найдены"]="No models found",
	["Без навыка"]="No skill",
	["Навыки не найдены"]="No skills found",
	["Модели OpenAI"]="OpenAI models",
	["Навык для сообщения"]="Skill for next message",
	["Уровень рассуждения"]="Reasoning effort",
	["Найти навык"]="Find a skill",
	["Обо мне · предпочтения для StudioGPT"]="About me · StudioGPT preferences",
	["Например, язык ответов и как ты предпочитаешь работать над игрой"]="For example, your preferred language and how you work on games",
	["Имя памяти для локального проекта"]="Memory name for this local project",
	["Сохранить"]="Save",
	["Очистить память этого проекта"]="Clear memory for this project",
	["История проекта · "]="Project history · ",
	["включена"]="on",
	["выключена"]="off",
	["Для локального проекта укажи имя памяти. После перезапуска введи то же имя."]="Choose a memory name for this local project. Reuse it after restarting.",
	["Обо мне действует для аккаунта. История сохраняется отдельно для этого плейса."]="Preferences apply to this account. History is separate for each place.",
	["Со следующего задания Build/Debug режим «Без запросов» разрешает правки игры, скриптов и Play Test. Для работы в нескольких плейсах откройте их в Studio и включите MCP в каждом. Автоправки сцены отдельно разрешают только объекты и свет."]="Skipping approvals allows edits, scripts and Play Tests in the next Build or Debug task. For multiple places, open each with MCP enabled. Auto-edit scene covers objects and lighting only.",
	["Ошибка · см. чат"]="Error · see chat",
	["Проверьте браузер"]="Check your browser",
	["Заверши вход в ChatGPT в браузере, затем нажми «Подключить». Если браузер не открылся, запусти Login.cmd."]="Sign in with ChatGPT in your browser, then click Connect. If no browser opened, run Login.cmd.",
	["Сначала сохрани имя памяти проекта."]="Save a project memory name first.",
	["Память проекта очищена."]="Project memory cleared.",
	["Сохранено."]="Saved.",
	["Нажми ещё раз, чтобы очистить"]="Click again to clear",
	["Подключение…"]="Connecting…",
	["Настройки"]="Settings",
	["Остановить"]="Stop",
	["Система"]="System",
	["Запрошена остановка"]="Stop requested",
	["Отправить"]="Send",
	["Отклонить"]="Decline",
	["Разрешить"]="Allow",
	["Codex · выполняется задача"]="Codex · working",
	["получен результат"]="result received",
	["Требуется подтверждение действия"]="Approval required",
	["Подтвердите действие · "]="Approve action · ",
	["\n\nПеред крупным изменением сохраните копию place на диск.\n\n"]="\n\nSave a local copy of your place before making major changes.\n\n",
	["Связь потеряна"]="Connection lost",
	["Операция"]="Operation",
	["Отчёт Studio"]="Studio report",
	["Мост занят другим окном Studio"]="Another Studio window is using the bridge.",
	["Подключение или задача уже выполняется"]="Already connecting or running a task.",
	["Нажмите «Войти через ChatGPT» или запустите Login.cmd, затем подключитесь заново."]="Click Sign in with ChatGPT or run Login.cmd, then reconnect.",
	["Codex не загрузил навыки. Переподключитесь к мосту."]="Codex could not load skills. Reconnect to the bridge.",
	["Подключение отменено"]="Connection cancelled.",
	["Окно Studio отключилось"]="The Studio window disconnected.",
	["Агент не отвечает три минуты. Запрошена остановка."]="No response for three minutes. Stop requested.",
	["Проверьте код подключения из окна Start.cmd"]="Check your connection code in the Start.cmd window.",
	["Ожидается POST JSON"]="Expected a JSON POST request.",
	["Слишком большой запрос"]="Request too large.",
	["Некорректный JSON"]="Invalid JSON.",
	["Некорректное окно"]="Invalid window.",
	["Сначала отключитесь от моста."]="Disconnect from the bridge first.",
	["Вход уже запущен. Проверьте браузер."]="Sign-in already started. Check your browser.",
	["Нажмите «Подключить»"]="Click Connect.",
	["Навык больше недоступен. Переподключитесь к мосту."]="Skill unavailable. Reconnect to the bridge.",
	["Переподключитесь через свой аккаунт ChatGPT."]="Reconnect with your ChatGPT account.",
	["Дождитесь завершения задания."]="Wait for the current task to finish.",
	["Неизвестный запрос"]="Unknown request.",
	["Codex не найден. Запустите Install.cmd."]="Codex not found. Run Install.cmd.",
	["Достигнут лимит Codex. Проверьте лимиты аккаунта и время сброса."]="Codex limit reached. Check your account limits and reset time.",
	["Модель недоступна. Выберите модель из списка."]="This model is unavailable. Choose a model from the list.",
	["Компонент Roblox MCP не найден. Обновите Roblox Studio."]="Roblox MCP was not found. Update Roblox Studio.",
	["Окно не найдено через MCP. Откройте Assistant → Manage MCP Servers и включите Enable Studio as MCP server."]="Window not found. Go to Assistant → Manage MCP Servers and turn on Enable Studio as MCP server.",
	["Раздел «Обо мне» рассчитан на 4 000 символов"]="About me is limited to 4,000 characters.",
	["Название памяти проекта должно быть не длиннее 100 символов"]="Use 100 characters or fewer for the memory name.",
	["Предыдущее действие ещё выполняется"]="The previous action is still running.",
	["Проверьте режим и текст задания"]="Check the mode and message (1–12,000 characters).",
	["Число итераций должно быть от 1 до 10"]="Choose between 1 and 10 iterations.",
	["Войдите через ChatGPT с помощью Login.cmd"]="Sign in with ChatGPT using Login.cmd.",
	["Аккаунт изменился. Подключитесь к мосту заново."]="Account changed. Reconnect to the bridge.",
	["Подтверждение устарело"]="This approval has expired.",
	["Не удалось сохранить память StudioGPT на диске."]="Could not save StudioGPT memory to disk.",
	["Выберите модель из каталога Codex"]="Select a model from the Codex catalog.",
	["Выберите доступный уровень рассуждения для этой модели"]="Choose a reasoning level supported by this model.",
	["Соединение закрыто"]="Connection closed.",
	["Текстовый ответ от модели не получен. Посмотрите журнал операций или отправьте уточнение."]="No text reply received. Check the log or send a follow-up.",
}
local function tr(text)
	if language=="ru" then return text end
	return english[text] or text
end
local function errorText(text)
	if language=="ru" then return text end
	local message=string.gsub(text,"^Ошибка: ","")
	message=string.gsub(message,"^Связь потеряна%. ","Connection lost. ")
	return tr(message)
end

local toolbar = plugin:CreateToolbar("StudioGPT")
local toggle = toolbar:CreateButton("StudioGPT", "StudioGPT · Codex", "rbxasset://textures/MenuBar/icon_chat.png", "StudioGPT")
toggle.ClickableWhenViewportHidden = true
local widget = plugin:CreateDockWidgetPluginGuiAsync("StudioGPT.Chat", DockWidgetPluginGuiInfo.new(Enum.InitialDockState.Right, false, false, 440, 650, 350, 380))
widget.Title = "StudioGPT"
widget.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
toggle.Click:Connect(function() widget.Enabled = not widget.Enabled end)
widget:GetPropertyChangedSignal("Enabled"):Connect(function() toggle:SetActive(widget.Enabled) end)

local bg = Color3.fromRGB(23, 25, 31)
local surface = Color3.fromRGB(40, 44, 53)
local accent = Color3.fromRGB(44, 110, 100)
local ink = Color3.fromRGB(233, 237, 243)
local function make(class, parent, props)
	local obj = Instance.new(class)
	for k,v in props do obj[k] = v end
	obj.Parent = parent
	return obj
end
local function corner(obj)
	make("UICorner", obj, {CornerRadius=UDim.new(0,6)})
end
local function frame(parent, pos, size)
	return make("Frame", parent, {Position=pos, Size=size, BackgroundColor3=bg, BorderSizePixel=0})
end
local function control(class,parent,text,pos,size)
	local obj = make(class,parent,{Text=text, Position=pos, Size=size, Font=Enum.Font.Gotham, TextSize=14, TextColor3=ink, BorderSizePixel=0, BackgroundColor3=surface})
	if class=="TextLabel" then
		obj.BackgroundTransparency=1
		obj.TextXAlignment=Enum.TextXAlignment.Left
	else
		corner(obj)
		if class=="TextBox" then obj.ClearTextOnFocus=false end
	end
	return obj
end
local function button(parent,text,pos,size,action)
	local b=control("TextButton",parent,text,pos,size)
	b.Activated:Connect(action)
	return b
end
local function scroll(parent,pos,size)
	local s=make("ScrollingFrame",parent,{Position=pos,Size=size,BackgroundColor3=bg,BorderSizePixel=0,CanvasSize=UDim2.new(),AutomaticCanvasSize=Enum.AutomaticSize.Y,ScrollBarThickness=5,ClipsDescendants=true})
	local layout=make("UIListLayout",s,{Padding=UDim.new(0,7),SortOrder=Enum.SortOrder.LayoutOrder})
	return s,layout
end
local root=frame(widget,UDim2.new(),UDim2.fromScale(1,1))
root.ClipsDescendants=true
local title=control("TextLabel",root,"StudioGPT",UDim2.fromOffset(12,5),UDim2.new(1,-138,0,25))
title.Font=Enum.Font.GothamBold
title.TextSize=20
local status=control("TextLabel",root,tr("Отключено"),UDim2.fromOffset(12,32),UDim2.new(1,-24,0,21))
local place=control("TextLabel",root,game.Name,UDim2.fromOffset(12,54),UDim2.new(1,-24,0,20))
place.TextTruncate=Enum.TextTruncate.AtEnd
status.TextTruncate=Enum.TextTruncate.AtEnd
local token=control("TextBox",root,"",UDim2.fromOffset(12,80),UDim2.new(1,-145,0,34))
local connectionCode=""
local function clearCode()
	connectionCode=""
	token.Text=""
	token.PlaceholderText=tr("Код подключения из CMD")
end
clearCode()
local function hasCode()
	if token.Text~="" then
		connectionCode=string.match(token.Text,"^%s*(.-)%s*$") or ""
		token.Text=""
		token.PlaceholderText=connectionCode~="" and tr("Код введён") or tr("Код подключения из CMD")
	end
	if connectionCode=="" then token:CaptureFocus();return false end
	return true
end
token.FocusLost:Connect(function()
	if token.Text~="" then hasCode() end
end)
local connect=control("TextButton",root,tr("Подключить"),UDim2.new(1,-125,0,80),UDim2.fromOffset(113,34))
connect.BackgroundColor3=accent
local chatPage=frame(root,UDim2.fromOffset(0,120),UDim2.new(1,0,1,-120))
chatPage.ClipsDescendants=true
local log,layout=scroll(chatPage,UDim2.fromOffset(12,34),UDim2.new(1,-24,1,-155))
local conversation=true
local messageRows={}
local conversationButton
local journalButton
local function visibleRole(role)
    return not conversation or role=="Вы" or role=="Codex" or role=="Ошибка"
end
local textService=game:GetService("TextService")
local row=0
local entries={}
local function sizeMessage(msg)
    local width=math.max(40,log.AbsoluteSize.X-26)
    local bounds=textService:GetTextSize(msg.Text,msg.TextSize,msg.Font,Vector2.new(width,1000000))
    msg.Size=UDim2.new(1,-8,0,math.ceil(bounds.Y)+18)
end
log:GetPropertyChangedSignal("AbsoluteSize"):Connect(function()
    for _,msg in entries do sizeMessage(msg) end
end)
local function add(role,text,messageId)
	if role=="Ошибка" then text=errorText(text) end
    local existing=messageId and messageRows[messageId]
    if existing and existing.Parent then existing.Text=tr(role).."\n"..text;sizeMessage(existing);return end
	row+=1
	local msg=control("TextLabel",log,tr(role).."\n"..text,UDim2.new(),UDim2.new(1,-8,0,0))
	msg.LayoutOrder=row
	msg:SetAttribute("Role",role)
	msg.Visible=visibleRole(role)
	if messageId then messageRows[messageId]=msg end
	msg.TextWrapped=true
	msg.TextYAlignment=Enum.TextYAlignment.Top
	msg.ClipsDescendants=true
	msg.BackgroundTransparency=0
	msg.BackgroundColor3=role=="Вы" and Color3.fromRGB(35,60,57) or surface
	corner(msg)
	make("UIPadding",msg,{PaddingLeft=UDim.new(0,9),PaddingRight=UDim.new(0,9),PaddingTop=UDim.new(0,7),PaddingBottom=UDim.new(0,7)})
	sizeMessage(msg)
	table.insert(entries,msg)
	if #entries>160 then table.remove(entries,1):Destroy() end
	task.defer(function() log.CanvasPosition=Vector2.new(0,layout.AbsoluteContentSize.Y) end)
end
local function tab(chat)
    conversation=chat
    conversationButton.BackgroundColor3=chat and accent or surface
    journalButton.BackgroundColor3=chat and surface or accent
    for _,msg in entries do msg.Visible=visibleRole(msg:GetAttribute("Role")) end
end
conversationButton=button(chatPage,tr("Ответы ИИ"),UDim2.fromOffset(12,0),UDim2.new(.5,-16,0,28),function() tab(true) end)
journalButton=button(chatPage,tr("Журнал"),UDim2.new(.5,4,0,0),UDim2.new(.5,-16,0,28),function() tab(false) end)
tab(true)
local editor=make("ScrollingFrame",chatPage,{
	Position=UDim2.new(0,12,1,-110),Size=UDim2.new(1,-24,0,60),
	BackgroundColor3=surface,BorderSizePixel=0,ScrollBarThickness=7,
	ScrollingDirection=Enum.ScrollingDirection.Y,CanvasSize=UDim2.new(),
	ClipsDescendants=true,
})
corner(editor)
local input=control("TextBox",editor,"",UDim2.fromOffset(6,4),UDim2.new(1,-21,0,52))
input.TextXAlignment=Enum.TextXAlignment.Left
input.TextYAlignment=Enum.TextYAlignment.Top
input.MultiLine=true
input.TextWrapped=true
input.PlaceholderText=tr("Сообщение для Codex…")
local measure=game:GetService("TextService")
local function updateEditor()
	local width=math.max(1,editor.AbsoluteSize.X-21)
	local function height(text)
		if text=="" or string.sub(text,-1)=="\n" then text..=" " end
		return measure:GetTextSize(text,input.TextSize,input.Font,Vector2.new(width,1000000)).Y
	end
	local content=math.max(52,height(input.Text)+4)
	input.Size=UDim2.new(1,-21,0,content)
	editor.CanvasSize=UDim2.fromOffset(0,content+8)
	if input.Text=="" then editor.CanvasPosition=Vector2.zero;return end
	if input.CursorPosition<1 or not input:IsFocused() then return end
	local y=height(string.sub(input.Text,1,input.CursorPosition-1))+4
	local top=editor.CanvasPosition.Y
	local bottom=top+editor.AbsoluteSize.Y
	if y>bottom-3 then editor.CanvasPosition=Vector2.new(0,y-editor.AbsoluteSize.Y+3)
	elseif y-input.TextSize<top then editor.CanvasPosition=Vector2.new(0,math.max(0,y-input.TextSize-3)) end
end
input:GetPropertyChangedSignal("Text"):Connect(updateEditor)
input:GetPropertyChangedSignal("CursorPosition"):Connect(updateEditor)
editor:GetPropertyChangedSignal("AbsoluteSize"):Connect(updateEditor)
local settings=frame(root,UDim2.fromOffset(0,120),UDim2.new(1,0,1,-120))
settings.ZIndex=3
settings.ClipsDescendants=true
settings.Visible=false
local pane=scroll(settings,UDim2.fromOffset(12,6),UDim2.new(1,-24,1,-12))
local order=0
local function setting(class,text,height)
	order+=1
	local o=control(class,pane,text,UDim2.new(),UDim2.new(1,-8,0,height or 34))
	o.LayoutOrder=order
	o.TextWrapped=true
	return o
end
local function get(key,default)
	local val=plugin:GetSetting(key)
	return if val==nil then default else val
end
local model=get("Model","")
local effort=get("Effort","")
local limit=get("Iterations",3)
local auto=get("AutoTest",true)
local verbose=get("Verbose",false)
local mode=get("Mode","Chat")
local models={}
local catalogReady=false
local skills,selectedSkill,skillsError={},"",""
local account,profile,localName="",nil,""
local localPlace=game.PlaceId==0
local modes={"Chat","Build","Debug","Review"}
local modeNames={Chat="Обсудить",Build="Создать",Debug="Отладить",Review="Осмотреть"}
local function cycle(items,current)
	return items[((table.find(items,current) or 0)%#items)+1]
end
local languageBtn=setting("TextButton","")
local modelBtn=setting("TextButton","")
local effortBtn=setting("TextButton","")
local skillBtn=setting("TextButton","")
local accountBtn=setting("TextButton","")
local personalBtn=setting("TextButton",tr("Обо мне и память"))
local limitBtn=setting("TextButton","")
local autoBtn=setting("TextButton","")
local autoScene=get("AutoScene",false)
local autoStudio=get("AutoStudio",false)
local fullBtn=setting("TextButton","",48)
local sceneBtn=setting("TextButton","")
local verboseBtn=setting("TextButton","")
local function findModel()
	for _,entry in models do
		if (model=="" and entry.isDefault) or entry.name==model then return entry end
	end
end
local function defaultEffortLabel(entry)
	local value=entry and entry.defaultEffort
	return if value and value~="" then tr("По умолчанию (")..value..")" else tr("По умолчанию")
end
local function labels()
	languageBtn.Text=if language=="ru" then "Язык · Русский → English" else "Language · English → Русский"
	local entry=findModel()
	local modelLabel=entry and entry.displayName or model
	if model=="" then
		modelLabel=if entry then tr("Авто (")..entry.displayName..")" else tr("Авто")
	end
	modelBtn.Text=tr("Модель · ")..(catalogReady and modelLabel or tr("подключите мост"))
	local effortLabel=if effort~="" then effort else defaultEffortLabel(entry)
	if catalogReady and (not entry or #entry.efforts==0) then effortLabel=tr("уровни недоступны") end
	effortBtn.Text=tr("Рассуждение · ")..(catalogReady and effortLabel or tr("подключите мост"))
	local skillName=tr("выбрать для следующего сообщения")
	for _,entry in skills do
		if entry.id==selectedSkill then skillName=entry.name;break end
	end
	skillBtn.Text=tr("Навык · ")..(catalogReady and skillName or tr("подключите мост"))
	accountBtn.Text=if account=="" then tr("Войти через ChatGPT") else tr("Отключить · ")..account
	personalBtn.Text=if profile then tr("Обо мне и память") else tr("Обо мне и память · подключите аккаунт")
	limitBtn.Text=tr("Максимум итераций · ")..limit
	autoBtn.Text="Play Test · "..(auto and tr("включён") or tr("выключен"))
	fullBtn.Text=tr("Без запросов в Studio · ")..(autoStudio and tr("включено") or tr("выключено"))
	sceneBtn.Text=tr("Автоправки сцены · ")..(autoScene and tr("включены") or tr("выключены"))
	verboseBtn.Text=tr("Подробный журнал · ")..(verbose and tr("включён") or tr("выключен"))
end
labels()

local picker=frame(settings,UDim2.fromOffset(12,6),UDim2.new(1,-24,1,-12))
picker.Visible=false
local pickerTitle=control("TextLabel",picker,"",UDim2.new(),UDim2.new(1,-90,0,30))
local search=control("TextBox",picker,"",UDim2.fromOffset(0,37),UDim2.new(1,-8,0,32))
search.PlaceholderText=tr("Найти модель по названию или ID")
local options=scroll(picker,UDim2.new(),UDim2.fromScale(1,1))
local optionRows={}
local pickerKind=""
local function closePicker()
	picker.Visible=false
	pane.Visible=true
end
local pickerBack=button(picker,tr("Назад"),UDim2.new(1,-83,0,0),UDim2.fromOffset(75,30),closePicker)
local function renderChoices()
	for _,rowButton in optionRows do rowButton:Destroy() end
	table.clear(optionRows)
	options.CanvasPosition=Vector2.zero
	local function addChoice(value,label,selected,onChoose,height)
		local rowButton=button(options,label,UDim2.new(),UDim2.new(1,-8,0,height or 34),function()
			onChoose(value)
			labels()
			closePicker()
		end)
		rowButton.LayoutOrder=#optionRows+1
		rowButton.TextWrapped=true
		if selected then rowButton.BackgroundColor3=accent end
		table.insert(optionRows,rowButton)
	end
	local entry=findModel()
	if pickerKind=="models" then
		local function chooseModel(value)
			if model==value then return end
			model=value
			effort=""
			plugin:SetSetting("Model",model)
			plugin:SetSetting("Effort",effort)
		end
		local query=string.lower(string.match(search.Text,"^%s*(.-)%s*$") or "")
		if query=="" then addChoice("",tr("Авто · модель по умолчанию"),model=="",chooseModel) end
		for _,candidate in models do
			local label=candidate.displayName
			if label~=candidate.name then label..="  ·  "..candidate.name end
			if string.find(string.lower(label),query,1,true) then
				if candidate.hidden then label..=tr("\nВне стандартного списка Codex") end
				addChoice(candidate.name,label,model==candidate.name,chooseModel,46)
			end
		end
		if #optionRows==0 then
			table.insert(optionRows,control("TextLabel",options,tr("Модели не найдены"),UDim2.new(),UDim2.new(1,-8,0,34)))
		end
	elseif pickerKind=="skills" then
		local query=string.lower(string.match(search.Text,"^%s*(.-)%s*$") or "")
		local function chooseSkill(value) selectedSkill=value end
		if query=="" then addChoice("",tr("Без навыка"),selectedSkill=="",chooseSkill) end
		for _,candidate in skills do
			if string.find(string.lower(candidate.name),query,1,true) then
				addChoice(candidate.id,candidate.name,selectedSkill==candidate.id,chooseSkill)
			end
		end
		if #skills==0 or #optionRows==0 then
			local label=control("TextLabel",options,skillsError~="" and errorText(skillsError) or tr("Навыки не найдены"),UDim2.new(),UDim2.new(1,-8,0,42))
			label.TextWrapped=true
			label.LayoutOrder=#optionRows+1
			table.insert(optionRows,label)
		end
	elseif entry then
		local function chooseEffort(value)
			effort=value
			plugin:SetSetting("Effort",value)
		end
		addChoice("",defaultEffortLabel(entry),effort=="",chooseEffort)
		for _,value in entry.efforts do addChoice(value,value,effort==value,chooseEffort) end
	end
end
local function openPicker(kind)
	if not catalogReady then return end
	local entry=findModel()
	if kind=="effort" and (not entry or #entry.efforts==0) then return end
	picker.Visible=false
	pickerKind=kind
	pickerTitle.Text=if kind=="models" then tr("Модели OpenAI") elseif kind=="skills" then tr("Навык для сообщения") else tr("Уровень рассуждения")
	search.Visible=kind~="effort"
	search.PlaceholderText=if kind=="skills" then tr("Найти навык") else tr("Найти модель по названию или ID")
	search.Text=""
	local top=search.Visible and 76 or 37
	options.Position=UDim2.fromOffset(0,top)
	options.Size=UDim2.new(1,0,1,-top)
	renderChoices()
	pane.Visible=false
	picker.Visible=true
end
search:GetPropertyChangedSignal("Text"):Connect(function()
	if picker.Visible and pickerKind~="effort" then renderChoices() end
end)
local personalPage=scroll(settings,UDim2.fromOffset(12,6),UDim2.new(1,-24,1,-12))
personalPage.Visible=false
local function personalRow(class,text,height,index)
	local controlRow=control(class,personalPage,text,UDim2.new(),UDim2.new(1,-8,0,height))
	controlRow.TextWrapped=true
	controlRow.LayoutOrder=index
	return controlRow
end
local personalBack=personalRow("TextButton",tr("Назад"),30,1)
local aboutLabel=personalRow("TextLabel",tr("Обо мне · предпочтения для StudioGPT"),30,2)
local aboutBox=personalRow("TextBox","",116,3)
aboutBox.MultiLine=true
aboutBox.TextXAlignment=Enum.TextXAlignment.Left
aboutBox.TextYAlignment=Enum.TextYAlignment.Top
aboutBox.PlaceholderText=tr("Например, язык ответов и как ты предпочитаешь работать над игрой")
local historyButton=personalRow("TextButton","",34,4)
local localBox=personalRow("TextBox","",34,5)
localBox.PlaceholderText=tr("Имя памяти для локального проекта")
localBox.Visible=localPlace
local savePersonal=personalRow("TextButton",tr("Сохранить"),34,6)
local forget=personalRow("TextButton",tr("Очистить память этого проекта"),34,7)
local personalStatus=personalRow("TextLabel","",54,8)
local historyOn=true
local clearArmed=false
local function closePersonal()
	personalPage.Visible=false
	pane.Visible=true
end
local function historyLabel()
	historyButton.Text=tr("История проекта · ")..(historyOn and tr("включена") or tr("выключена"))
end
personalBtn.Activated:Connect(function()
	if not profile then return end
	aboutBox.Text=profile.about
	localBox.Text=localName
	historyOn=profile.enabled
	historyLabel()
	clearArmed=false
	forget.Text=tr("Очистить память этого проекта")
	personalStatus.Text=if localPlace then tr("Для локального проекта укажи имя памяти. После перезапуска введи то же имя.") else tr("Обо мне действует для аккаунта. История сохраняется отдельно для этого плейса.")
	pane.Visible=false
	personalPage.Visible=true
end)
personalBack.Activated:Connect(closePersonal)
historyButton.Activated:Connect(function() historyOn=not historyOn;historyLabel() end)
settings:GetPropertyChangedSignal("Visible"):Connect(function()
	if not settings.Visible then closePicker();closePersonal() end
end)
modelBtn.Activated:Connect(function() openPicker("models") end)
effortBtn.Activated:Connect(function() openPicker("effort") end)
skillBtn.Activated:Connect(function() openPicker("skills") end)

local function updateCatalog(entries)
	models=entries
	catalogReady=true
	local entry=findModel()
	if model~="" and not entry then
		model=""
		plugin:SetSetting("Model",model)
		entry=findModel()
	end
	if effort~="" and (not entry or not table.find(entry.efforts,effort)) then
		effort=""
		plugin:SetSetting("Effort",effort)
	end
	labels()
end
limitBtn.Activated:Connect(function() limit=limit%10+1;plugin:SetSetting("Iterations",limit);labels() end)
autoBtn.Activated:Connect(function() auto=not auto;plugin:SetSetting("AutoTest",auto);labels() end)
fullBtn.Activated:Connect(function() autoStudio=not autoStudio;plugin:SetSetting("AutoStudio",autoStudio);labels() end)
sceneBtn.Activated:Connect(function() autoScene=not autoScene;plugin:SetSetting("AutoScene",autoScene);labels() end)
verboseBtn.Activated:Connect(function() verbose=not verbose;plugin:SetSetting("Verbose",verbose);labels() end)
local autoHint=setting("TextLabel",tr("Со следующего задания Build/Debug режим «Без запросов» разрешает правки игры, скриптов и Play Test. Для работы в нескольких плейсах откройте их в Studio и включите MCP в каждом. Автоправки сцены отдельно разрешают только объекты и свет."),114)
local window=Http:GenerateGUID(false)
local connected,busy,alive,opening=false,false,true,false
local after=0
local pending=nil
local function request(route,data)
	data=data or {}
	data.window=window
	data.language=language
	local response=Http:RequestAsync({Url="http://127.0.0.1:38471/"..route,Method="POST",Headers={["Content-Type"]="application/json",Authorization="Bearer "..connectionCode},Body=Http:JSONEncode(data)})
	local parsed=Http:JSONDecode(response.Body)
	if not response.Success then error(errorText(parsed.error or response.StatusMessage),0) end
	return parsed
end
local function run(fn)
	task.spawn(function()
		local ok,err=pcall(fn)
		if not ok and alive then add("Ошибка",tostring(err));status.Text=tr("Ошибка · см. чат");settings.Visible=false end
	end)
end
local function showStatus(text)
	status.Text=text
	Tween:Create(status,TweenInfo.new(0.15),{TextColor3=connected and Color3.fromRGB(136,222,193) or ink}):Play()
end
accountBtn.Activated:Connect(function()
	if opening or busy then return end
	if connected then
		run(function()
			request("close")
			connected=false;catalogReady=false;account="";profile=nil
			clearCode();localName="";aboutBox.Text="";localBox.Text=""
			labels();settings.Visible=false;showStatus(tr("Отключено"))
		end)
		return
	end
	if not hasCode() then return end
	run(function()
		request("login")
		settings.Visible=false
		showStatus(tr("Проверьте браузер"))
		add("Codex",tr("Заверши вход в ChatGPT в браузере, затем нажми «Подключить». Если браузер не открылся, запусти Login.cmd."))
	end)
end)
local personalSaving=false
local function saveMemory(clear)
	if not connected or personalSaving then return end
	if clear and localPlace and localName=="" then personalStatus.Text=tr("Сначала сохрани имя памяти проекта.");return end
	local name=if localPlace then string.match(localBox.Text,"^%s*(.-)%s*$") or "" else ""
	local about,enabled=aboutBox.Text,historyOn
	personalSaving=true
	run(function()
		local ok,err=pcall(request,"personal",{about=about,enabled=enabled,localName=clear and localName or name,clear=clear})
		personalSaving=false
		if not ok then personalStatus.Text=errorText(tostring(err));return end
		if clear then
			personalStatus.Text=tr("Память проекта очищена.")
		else
			localName=name
			profile={about=about,enabled=enabled}
			personalStatus.Text=tr("Сохранено.")
		end
		clearArmed=false
		forget.Text=tr("Очистить память этого проекта")
	end)
end
savePersonal.Activated:Connect(function() saveMemory(false) end)
forget.Activated:Connect(function()
	if not clearArmed then
		clearArmed=true
		forget.Text=tr("Нажми ещё раз, чтобы очистить")
		return
	end
	saveMemory(true)
end)
connect.Activated:Connect(function()
	if opening or busy then return end
	if not hasCode() then return end
	opening=true
	run(function()
		showStatus(tr("Подключение…"))
		print("StudioGPT window "..window)
		local ok,r=pcall(request,"open",{placeId=string.format("%.0f",game.PlaceId)})
		opening=false;connected=ok
		if not ok then catalogReady=false;account="";profile=nil;labels();error(r,0) end
		account=r.account or ""
		profile=r.personal
		skills=r.skills or {}
		skillsError=r.skillsError or ""
		selectedSkill=""
		after=0;updateCatalog(r.models);settings.Visible=false;showStatus(r.status)
	end)
end)
local settingsButton=button(root,tr("Настройки"),UDim2.new(1,-113,0,6),UDim2.fromOffset(101,30),function() settings.Visible=not settings.Visible end)
local modeBtn
modeBtn=button(chatPage,tr(modeNames[mode] or mode),UDim2.new(0,12,1,-42),UDim2.new(0.25,-10,0,32),function()
	if busy then return end
	mode=cycle(modes,mode);modeBtn.Text=tr(modeNames[mode]);plugin:SetSetting("Mode",mode)
end)
local stopButton=button(chatPage,tr("Остановить"),UDim2.new(0.25,7,1,-42),UDim2.new(0.34,-10,0,32),function() if connected then run(function() request("stop");add("Система",tr("Запрошена остановка")) end) end end)
local sending=false
local sendButton=button(chatPage,tr("Отправить"),UDim2.new(0.59,5,1,-42),UDim2.new(0.41,-17,0,32),function()
	if not connected then token:CaptureFocus();return end
	if busy or sending or input.Text=="" then return end
	local text=input.Text
	local skill=selectedSkill
	sending=true
	run(function()
		local ok,r=pcall(request,"start",{mode=mode,text=text,model=model,effort=effort,limit=limit,autoTest=auto,autoScene=autoScene,autoStudio=autoStudio,skill=skill,localName=localName})
		sending=false
		if not ok then error(r,0) end
		if input.Text==text then input.Text="" end
		if selectedSkill==skill then selectedSkill="";labels() end
	end)
end)
sendButton.BackgroundColor3=accent
-- Approval arguments remain scrollable even on a narrow dock.
local approval=frame(root,UDim2.fromOffset(0,78),UDim2.new(1,0,1,-78))
approval.ZIndex=4
approval.ClipsDescendants=true
approval.Visible=false
local function updatePageVisibility()
    chatPage.Visible=not settings.Visible and not approval.Visible
    token.Visible=not approval.Visible
    connect.Visible=not approval.Visible
    if approval.Visible then settings.Visible=false end
end
settings:GetPropertyChangedSignal("Visible"):Connect(updatePageVisibility)
approval:GetPropertyChangedSignal("Visible"):Connect(updatePageVisibility)
updatePageVisibility()
local detailPane=scroll(approval,UDim2.fromOffset(12,8),UDim2.new(1,-24,1,-60))
local detail=control("TextLabel",detailPane,"",UDim2.new(),UDim2.new(1,-8,0,0))
detail.TextWrapped=true;detail.AutomaticSize=Enum.AutomaticSize.Y
local function decide(value)
	local item=pending
	if item then run(function() request("decision",{id=item.id,accept=value});if pending==item then approval.Visible=false end end) end
end
local stopApproval=button(approval,tr("Остановить"),UDim2.new(0,8,1,-42),UDim2.new(0.33,-10,0,32),function() run(function() request("stop") end) end)
local declineButton=button(approval,tr("Отклонить"),UDim2.new(0.33,4,1,-42),UDim2.new(0.33,-6,0,32),function() decide(false) end)
local allowButton=button(approval,tr("Разрешить"),UDim2.new(0.66,2,1,-42),UDim2.new(0.34,-10,0,32),function() decide(true) end)

languageBtn.Activated:Connect(function()
	language=if language=="en" then "ru" else "en"
	plugin:SetSetting("Language",language)
	connect.Text=tr("Подключить")
	conversationButton.Text=tr("Ответы ИИ")
	journalButton.Text=tr("Журнал")
	pickerBack.Text=tr("Назад")
	personalBack.Text=tr("Назад")
	aboutLabel.Text=tr("Обо мне · предпочтения для StudioGPT")
	savePersonal.Text=tr("Сохранить")
	forget.Text=tr("Очистить память этого проекта")
	autoHint.Text=tr("Со следующего задания Build/Debug режим «Без запросов» разрешает правки игры, скриптов и Play Test. Для работы в нескольких плейсах откройте их в Studio и включите MCP в каждом. Автоправки сцены отдельно разрешают только объекты и свет.")
	settingsButton.Text=tr("Настройки")
	stopButton.Text=tr("Остановить")
	sendButton.Text=tr("Отправить")
	stopApproval.Text=tr("Остановить")
	declineButton.Text=tr("Отклонить")
	allowButton.Text=tr("Разрешить")
	modeBtn.Text=tr(modeNames[mode] or mode)
	token.PlaceholderText=tr(connectionCode~="" and "Код введён" or "Код подключения из CMD")
	input.PlaceholderText=tr("Сообщение для Codex…")
	aboutBox.PlaceholderText=tr("Например, язык ответов и как ты предпочитаешь работать над игрой")
	localBox.PlaceholderText=tr("Имя памяти для локального проекта")
	if opening then showStatus(tr("Подключение…"))
	elseif busy then showStatus(tr("Codex · выполняется задача"))
	elseif not connected then showStatus(tr("Отключено")) end
	labels()
end)
task.spawn(function()
	while alive do
		if connected and not opening then
			local ok,r=pcall(request,"state",{after=after})
			if ok then
				busy=r.busy
				showStatus(busy and tr("Codex · выполняется задача") or r.status)
				for _,e in r.events do
					after=math.max(after,e.id)
					if verbose or e.role~="MCP" or (not string.find(e.text,"получен результат",1,true) and not string.find(e.text,"result received",1,true)) then add(e.role,e.text,e.messageId) end
				end
				pending=r.pending
				approval.Visible=pending~=nil
				if pending then showStatus(tr("Требуется подтверждение действия")) end
				if pending then detail.Text=tr("Подтвердите действие · ")..pending.name..tr("\n\nПеред крупным изменением сохраните копию place на диск.\n\n")..pending.detail end
			else
				connected=false;busy=false;pending=nil;approval.Visible=false
				catalogReady=false;account="";profile=nil;closePicker();closePersonal();labels()
				clearCode();localName="";aboutBox.Text="";localBox.Text=""
				showStatus(tr("Связь потеряна"));add("Ошибка",tostring(r))
			end
		end
		task.wait(busy and 1 or 3)
	end
end)
plugin.Unloading:Connect(function()
	alive=false
	if connected then task.spawn(function() pcall(request,"close") end) end
end)
