const e=`<body class="__MODE__">
<div id="bg1"></div>
<div id="top-bar"></div>
<div id="top-settings-holder">
<div id="ai-config-button" class="drawer"><div class="drawer-toggle drawer-header">
<div id="leftNavDrawerIcon" class="drawer-icon fa-solid fa-sliders fa-fw __LEFT__Icon"></div></div>
<div id="left-nav-panel" class="drawer-content fillLeft __LEFT__Drawer">
<div id="left-nav-panelheader" class="fa-solid fa-grip drag-grabber"></div>
<div id="lm_button_panel_pin_div"><input type="checkbox" id="lm_button_panel_pin" inert="" autocomplete="off"><label inert=""><div class="unchecked fa-solid fa-unlock right_menu_button"></div><div class="checked fa-solid fa-lock right_menu_button"></div></label></div>
<div id="labModeWarning" class="redWarningBG textAlignCenter displayNone">疯狂实验室模式开启</div><a class="topRightInset" inert=""><span class="note-link-span fa-solid fa-circle-question"></span></a><div class="scrollableInner"><div class="flex-container flexNoGap" id="ai_response_configuration" style="display:flex">
<div id="respective-presets-block" class="width100p">
<div id="openai_api-presets" style="display:flex"><div><div class="margin0 title_restorable standoutHeader"><strong><span>对话补全预设</span></strong><div class="flex-container flexNoWrap gap3px preset_manager_header_actions">
<div id="import_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-import"></i></div>
<div id="export_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-export"></i></div>
<div id="delete_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-trash-can"></i></div></div></div><div class="flex-container flexNoGap flexNoWrap preset_manager_select_row"><select id="settings_preset_openai" class="flex1 text_pole" inert=""><option>夏日来信</option></select>
<div id="luker_char_bound_preset_badge" class="luker-char-bound-preset-badge displayNone"><i class="fa-solid fa-link fa-fw"></i><span>角色卡绑定</span></div><div class="flex-container flexNoWrap marginLeft5 gap3px preset_manager_select_actions">
<div id="update_oai_preset" class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-save"></i></div><div class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-pencil"></i></div>
<div id="new_oai_preset" class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-circle-plus"></i></div></div></div></div></div></div>
<div id="respective-ranges-and-temps" class="width100p">
<div id="range_block_openai" style="display:block"><div class="range-block"><label class="checkbox_label" inert=""><input id="oai_max_context_unlocked" type="checkbox" checked inert="" autocomplete="off"><span>解锁上下文长度</span></label><div class="toggle-description justifyLeft"><span>AI可见的最大上下文长度</span></div></div><div class="range-block"><div class="range-block-title">上下文长度（以词符数计）</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="openai_max_context" value="8192" max="16384" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="openai_max_context_counter" value="8192" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">最大回复长度（以词符数计）</div><div class="wide100p"><input type="number" id="openai_max_tokens" class="text_pole" value="2048" inert="" autocomplete="off"></div></div><div class="range-block"><div class="range-block-title">每次生成多个备选回复</div><div class="wide100p"><input type="number" id="n_openai" class="text_pole" value="1" inert="" autocomplete="off"></div></div><div class="inline-drawer m-t-1 wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b>生成参数</b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content" style="display:block"><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="stream_toggle" type="checkbox" checked inert="" autocomplete="off"><span>流式传输</span></label><div class="toggle-description justifyLeft"><span>随着回复的生成，逐词逐句地显示结果。</span><br><span>当此选项关闭时，回复将在完成后一次性显示。</span></div></div><div class="range-block"><div class="range-block-title">温度</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="temp_openai" value="0.85" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="temp_counter_openai" value="0.85" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">频率惩罚</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="freq_pen_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="freq_pen_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">存在惩罚</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="pres_pen_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="pres_pen_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">Top K</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_k_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_k_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">Top P</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_p_openai" value="0.95" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_p_counter_openai" value="0.95" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">重复惩罚</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="repetition_penalty_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="repetition_penalty_counter_openai" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">Min P</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="min_p_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="min_p_counter_openai" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">Top A</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_a_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_a_counter_openai" inert="" autocomplete="off"></div></div></div></div></div><div class="inline-drawer m-t-1 wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b>快速提示词编辑</b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><div class="range-block m-t-1"><div class="justifyLeft">主要</div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="main_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="justifyLeft">辅助的</div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="nsfw_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="justifyLeft">后续历史指令</div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="jailbreak_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div></div></div><div class="inline-drawer wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b>实用提示词</b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>世界信息格式模板</span>
<div id="wi_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>在插入提示词之前包裹激活的世界信息条目。</span><span>使用</span><code>{0}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="wi_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>场景格式模板</span>
<div id="scenario_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>使用</span><code>{{scenario}}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="scenario_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>角色设定格式模板</span>
<div id="personality_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>使用</span><code>{{personality}}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="personality_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>群聊推进提示词模板</span>
<div id="group_nudge_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>在群聊记录的末尾发送，以强制特定角色回复。</span></div><div class="wide100p"><textarea id="group_nudge_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>新聊天</span>
<div id="newchat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>设置在聊天历史的开头，表示新的聊天即将开始。</span></div><div class="wide100p"><textarea id="newchat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>新群聊</span>
<div id="newgroupchat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>设置在聊天记录的开头，表示新的群聊即将开始。</span></div><div class="wide100p"><textarea id="newgroupchat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>新示例聊天</span>
<div id="newexamplechat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>设置在对话示例的开头，以表明新的示例聊天即将开始。</span></div><div class="wide100p"><textarea id="newexamplechat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>继续推进</span>
<div id="continue_nudge_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>当按下继续按钮时在聊天记录的末尾设置。</span></div><div class="wide100p"><textarea id="continue_nudge_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title justifyLeft">替换空消息</div><div class="toggle-description justifyLeft"><span>当文本框为空时，发送此文本而不是空白。</span></div><div class="wide100p"><textarea id="send_if_empty_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div></div></div><div class="range-block"><div class="range-block-title justifyLeft">种子</div><div class="toggle-description justifyLeft">设置此值以得到确定性结果。使用 -1 表示随机种子。</div><div class="wide100p"><input type="number" id="seed_openai" class="text_pole" inert="" autocomplete="off"></div></div></div></div>
<div id="advanced-ai-config-block" class="width100p">
<div id="openai_settings" style="display:block"><div class=""><div class="inline-drawer wide100p flexFlowColumn"><div class="inline-drawer-toggle inline-drawer-header"><div class="flex-container alignItemsCenter"><b>角色名称行为</b><span class="opacity50p fa-solid fa-circle-info"></span><small class="flexBasis100p">(<span id="character_names_display"></span>)</small></div><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_none" inert="" autocomplete="off"><span>不导入</span><small class="flexBasis100p">不添加角色名称前缀。在群聊中可能导致错误行为，谨慎勾选。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_default" inert="" autocomplete="off"><span>默认</span><small class="flexBasis100p">群聊和过去的角色除外。否则，请确保在提示词中提供了姓名。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_completion" inert="" autocomplete="off"><span>补全对象</span><small class="flexBasis100p">适用限制：仅限拉丁字母数字和下划线。不适用于所有补全源，尤其是：Claude、MistralAI、Google。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_content" inert="" autocomplete="off"><span>消息内容</span><small class="flexBasis100p">在消息内容中添加角色名称。</small></label><input type="hidden" id="names_behavior" class="displayNone" inert="" autocomplete="off"></div></div><div class="inline-drawer wide100p flexFlowColumn marginBot10"><div class="inline-drawer-toggle inline-drawer-header"><div class="flex-container alignItemsCenter"><b>继续后缀</b><span class="opacity50p fa-solid fa-circle-info"></span><small class="flexBasis100p">(<span id="continue_postfix_display"></span>)</small></div><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_none" inert="" autocomplete="off"><span>不导入</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_space" inert="" autocomplete="off"><span>空格</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_newline" inert="" autocomplete="off"><span>换行</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_double_newline" inert="" autocomplete="off"><span>双换行</span></label><input type="hidden" id="continue_postfix" class="displayNone" inert="" autocomplete="off"></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="continue_prefill" type="checkbox" inert="" autocomplete="off"><span>继续预填充</span></label><div class="toggle-description justifyLeft"><span>继续发送的是作为助手角色的最后一条消息，而不是带有指示的系统消息。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="squash_system_messages" type="checkbox" inert="" autocomplete="off"><span>压缩系统消息</span></label><div class="toggle-description justifyLeft"><span>将连续的系统消息合并为一条（不包括示例对话），可能会提高一些模型的连贯性。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="use_sysprompt" type="checkbox" inert="" autocomplete="off"><span><span>使用系统提示词</span></span></label><div class="toggle-description justifyLeft marginBot5"><span>为支持的模型发送系统提示词。如果禁用，则用户消息将添加到提示词的开头。</span></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_enable_web_search" type="checkbox" inert="" autocomplete="off"><span>启用联网搜索</span></label><div class="flexBasis100p toggle-description justifyLeft"><span>使用后端提供的联网搜索功能。</span><b>收费，每个提示词会多收 $0.02。</b></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_function_calling" type="checkbox" inert="" autocomplete="off"><span>启用函数调用</span>
<div id="openai_function_calling_supported"><i class="icon-supported fa-solid fa-circle-check"></i><i class="icon-unsupported fa-solid fa-circle-exclamation"></i></div></label><div class="flexBasis100p toggle-description justifyLeft"><span>允许使用</span><a inert="">功能工具</a>。<span>可以被各种扩展利用来提供附加功能。</span><strong>当提示词后处理设为「单一用户消息」时不支持。</strong></div>
<div id="tool_call_recurse_limit_block" class="range-block wide100p"><div class="range-block-title"><small>工具调用递归上限</small><div class="fa-solid fa-circle-info opacity50p margin5"></div></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="tool_call_recurse_limit" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="tool_call_recurse_limit_counter" inert="" autocomplete="off"></div></div></div></div><div class="range-block"><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert="">交错思维</label><select id="tool_reasoning_mode" inert=""><option>已禁用</option><option>自上一条用户消息起</option><option>活动工具链</option></select></div></div><div class="toggle-description justifyLeft"><span>发送前面助手轮次的推理并附在工具调用请求中，以维持交错思维上下文。</span></div>
<div id="openrouter_interleaved_thinking_disabled_hint" class="toggle-description justifyLeft" style="display:none;"><em>启用“请求模型推理”以使用交错思考。</em></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_media_inlining" type="checkbox" inert="" autocomplete="off"><span>发送内联媒体</span><div class="flex-container">
<div id="openai_image_inlining_supported"><i class="icon-supported fa-solid fa-image"></i><i class="icon-unsupported fa-solid fa-image"></i></div>
<div id="openai_video_inlining_supported"><i class="icon-supported fa-solid fa-film"></i><i class="icon-unsupported fa-solid fa-film"></i></div>
<div id="openai_audio_inlining_supported"><i class="icon-supported fa-solid fa-music"></i><i class="icon-unsupported fa-solid fa-music"></i></div></div></label>
<div id="image_inlining_hint" class="flexBasis100p toggle-description justifyLeft"><span>如果模型支持，就可以在提示词中发送媒体文件。</span><strong>视频必须在 20MB 以下且时长不超过1分钟。</strong><strong>音频必须小于 20 MB。</strong></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert="">图片画质</label><select id="openai_inline_image_quality" inert=""><option>自动</option><option>低</option><option>高</option></select></div></div></div>
<div id="request_images_block" class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="openai_request_images" type="checkbox" inert="" autocomplete="off"><span><span>请求图片返回</span><i class="opacity50p fa-solid fa-circle-info"></i></span></label><div class="toggle-description justifyLeft marginBot5"><span>允许模型返回图片附件。</span><em>与函数调用不兼容，是否支持联网搜索取决于所选图像模型。</em></div>
<div id="request_images_settings" class="flex-container wide100p textAlignCenter"><div class="flex1"><label inert=""><small>分辨率</small></label><select id="request_image_resolution" class="text_pole" inert=""><option>自动</option><option>1K</option><option>2K</option><option>4K</option></select></div><div class="flex1"><label inert=""><small>宽高比</small></label><select id="request_image_aspect_ratio" class="text_pole" inert=""><option>自动</option><option>1:1</option><option>9:16</option><option>16:9</option><option>3:4</option><option>4:3</option><option>3:2</option><option>2:3</option><option>5:4</option><option>4:5</option><option>21:9</option></select></div></div></div><div class="range-block" id="openai_show_thoughts_block"><label class="checkbox_label widthFreeExpand" inert=""><input id="openai_show_thoughts" type="checkbox" inert="" autocomplete="off"><span>显示思维链</span></label><div class="toggle-description justifyLeft marginBot5"><strong>此设置只影响思维链是否可见。</strong></div></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10" id="openai_reasoning_effort_block"><div class="flex-container oneline-dropdown"><label inert=""><span>推理强度</span><a class="opacity50p fa-solid fa-circle-question" inert=""></a></label><select id="openai_reasoning_effort" inert=""><option>自动</option><option>关闭</option><option>极低</option><option>低</option><option>中</option><option>高</option><option>极高</option><option>最高</option></select><small id="openai_reasoning_effort_hint" class="toggle-description justifyLeft marginBot5"></small></div></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert=""><span>详细程度</span></label><select id="openai_verbosity" inert=""><option>自动</option><option>低</option><option>中</option><option>高</option></select><div class="toggle-description justifyLeft marginBot5">限制模型回复的详略程度。</div><strong class="toggle-description justifyLeft marginBot5">
                                                On adaptive-thinking Claude models, a non-automatic Reasoning Effort takes precedence over Verbosity.
                                            </strong></div></div><div class="range-block"><div class="wide100p"><div class="flex-container alignItemsCenter"><span id="claude_assistant_prefill_text">AI预填</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><textarea id="claude_assistant_prefill" class="text_pole textarea_compact autoSetHeight" placeholder="以如下内容开始Claude的回答..." inert="" autocomplete="off"></textarea></div>
<div id="claude_function_prefill_warning"><i class="fa-solid fa-circle-info"></i><span>Prefills won't work when function calling is enabled and any tools are registered.</span></div></div></div><div class="range-block"><label class="checkbox_label flexWrap" inert=""><input id="kimi_partial_mode" type="checkbox" inert="" autocomplete="off"><span class="horizontalCheck">Kimi 部分预填充模式</span></label>
<div id="kimi_partial_config" class="wide100p"><div class="flex-container alignItemsCenter"><span id="kimi_partial_content_text">部分预填充内容</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><textarea id="kimi_partial_content" class="text_pole textarea_compact autoSetHeight" placeholder="以如下内容开始Kimi的回答..." inert="" autocomplete="off"></textarea><div class="range-block-title">预填充名称来源</div><select id="kimi_partial_name_source" class="text_pole" inert=""><option>不设置名称</option><option>使用角色卡名称</option><option>手动输入名称</option></select>
<div id="kimi_partial_name_block" class="displayNone"><div class="flex-container alignItemsCenter"><span id="kimi_partial_name_text">预填充名称</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><input id="kimi_partial_name" type="text" class="text_pole wide100p" placeholder="锚定回复口吻的预填充名称" inert="" autocomplete="off"></div>
<div id="kimi_partial_warning"><i class="fa-solid fa-circle-info"></i><span>注册工具或启用结构化输出时，部分预填充将被忽略。</span></div></div></div><div class="range-block m-t-1">
<div id="logit_bias_openai" class="range-block-title openai_restorable">Logit 偏置</div><div class="toggle-description justifyLeft"><span>有助于禁止或加强某些单词的使用</span><span>确认使用以下工具进行词符解析</span><a inert="">分词器</a>。</div><div class="openai_logit_bias_preset_form"><select id="openai_logit_bias_preset" inert=""></select><i id="openai_logit_bias_new_preset" class="menu_button fa-solid fa-plus"></i><i id="openai_logit_bias_import_preset" class="menu_button fa-solid fa-file-import"></i><i id="openai_logit_bias_export_preset" class="menu_button fa-solid fa-file-export"></i><i id="openai_logit_bias_delete_preset" class="menu_button fa-solid fa-trash-can"></i></div><div class="inline-drawer wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b>查看/编辑偏置预设</b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content">
<div id="openai_logit_bias_new_entry" class="menu_button wide100p flex-container justifyCenter">添加偏置条目</div><div class="openai_logit_bias_list"></div><div class="m-t-1"><small><i class="fa-solid fa-lightbulb"></i><span>大多数词符都有一个前导空格。</span></small></div></div></div></div><div class="range-block m-b-1">
<div id="completion_prompt_manager"></div></div></div></div></div></div></div></div>
<div id="sys-settings-button" class="drawer"><div class="drawer-toggle drawer-header">
<div id="API-status-top" class="drawer-icon fa-solid fa-plug-circle-exclamation fa-fw closedIcon"></div></div></div>
<div id="advanced-formatting-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-font fa-fw closedIcon"></div></div></div>
<div id="WI-SP-button" class="drawer"><div class="drawer-toggle drawer-header">
<div id="WIDrawerIcon" class="drawer-icon fa-solid fa-book-atlas fa-fw closedIcon "></div></div></div>
<div id="user-settings-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-user-cog fa-fw closedIcon"></div></div></div>
<div id="backgrounds-button" class="drawer">
<div id="backgrounds-drawer-toggle" class="drawer-toggle drawer-header"><div class="drawer-icon fa-solid fa-panorama fa-fw closedIcon"></div></div></div>
<div id="extensions-settings-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-cubes fa-fw closedIcon"></div></div></div>
<div id="persona-management-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-face-smile fa-fw closedIcon"></div></div></div>
<div id="rightNavHolder" class="drawer">
<div id="unimportantYes" class="drawer-toggle drawer-header">
<div id="rightNavDrawerIcon" class="drawer-icon fa-solid fa-address-card fa-fw __RIGHT__Icon"></div></div><nav id="right-nav-panel" class="drawer-content __RIGHT__Drawer fillRight">
<div id="right-nav-panelheader" class="fa-solid fa-grip drag-grabber"></div>
<div id="CharListButtonAndHotSwaps" class="flex-container flexnowrap"><div class="flexFlowColumn flex-container">
<div id="rm_button_panel_pin_div" class="alignitemsflexstart"><input type="checkbox" id="rm_button_panel_pin" inert="" autocomplete="off"><label inert=""><div class="fa-solid unchecked fa-unlock right_menu_button"></div><div class="fa-solid checked fa-lock right_menu_button"></div></label></div><div class="right_menu_button fa-solid fa-list-ul" id="rm_button_characters"></div></div>
<div id="HotSwapWrapper" class="alignitemscenter flex-container margin0auto wide100p"><div class="hotswap avatars_inline scroll-reset-container expander"></div></div></div>
<div id="rm_PinAndTabs">
<div id="right-nav-panel-tabs" class="">
<div id="rm_button_selected_ch"><h2 class="interactable"></h2></div>
<div id="result_info" class="flex-container" style="display: none;">
<div id="result_info_text"><div><strong id="result_info_total_tokens"><span>正在计算...</span></strong><span>人设词符数</span></div><div><small>
                                        (<span id="result_info_permanent_tokens"></span><span>恒定的</span>)
                                    </small></div></div><a id="chartokenwarning" class="right_menu_button fa-solid fa-triangle-exclamation" inert=""></a><i class="fa-solid fa-ranking-star right_menu_button rm_stats_button"></i><i id="hideCharPanelAvatarButton" class="fa-solid fa-eye right_menu_button"></i></div></div></div><div class="scrollableInner">
<div id="rm_characters_block" class="right_menu" style="display:flex">
<div id="charListFixedTop">
<div id="rm_button_bar">
<div id="rm_button_create" class="menu_button fa-solid fa-user-plus"></div>
<div id="character_import_button" class="menu_button fa-solid fa-file-import"></div>
<div id="external_import_button" class="menu_button fa-solid fa-cloud-arrow-down"></div>
<div id="rm_button_group_chats" class="menu_button fa-solid fa-users-gear"></div>
<div id="rm_buttons_container"></div><select id="character_sort_order" class="flex1 text_pole textarea_compact" inert=""><option hidden>搜索</option><option>搜索</option><option>Z-A</option><option>最新</option><option>最旧</option><option>收藏夹</option><option selected>最近</option><option>最多聊天</option><option>最少聊天</option><option>最多词符</option><option>最少词符</option><option>随机</option></select>
<div id="rm_button_search" class="right_menu_button fa-fw fa-solid fa-search"></div></div>
<div id="form_character_search_form"><input id="character_search_bar" class="text_pole textarea_compact width100p" type="search" placeholder="搜索…" inert="" autocomplete="off"></div><div class="rm_tag_controls"><div class="tags rm_tag_filter"></div><div class="tags rm_tag_bogus_drilldown"></div></div></div>
<div id="rm_print_characters_pagination"><i id="charListGridToggle" class="fa-solid fa-table-cells-large menu_button"></i><i id="bulkEditButton" class="fa-solid fa-edit menu_button bulkEditButton"></i>
<div id="bulkSelectedCount" class="bulkEditOptionElement paginationjs-nav"></div><i id="bulkSelectAllButton" class="fa-solid fa-check-double menu_button bulkEditOptionElement bulkSelectAllButton" style="display: none;"></i><i id="bulkDeleteButton" class="fa-solid fa-trash menu_button bulkEditOptionElement bulkDeleteButton" style="display: none;"></i></div>
<div id="rm_print_characters_block" class="flexFlowColumn"><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="0"><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">江屿</span><small class="ch_additional_info character_version">v1.0</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">迟到的夏日来信</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">海边</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="1"><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">夏禾</span><small class="ch_additional_info character_version">v1.1</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">雨天的咖啡馆</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">旧友</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="2"><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">南枝</span><small class="ch_additional_info character_version">v1.2</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">花店开门之前</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">花店</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="3"><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">明川</span><small class="ch_additional_info character_version">v1.3</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">山间邮局</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">旅行</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="4"><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">小满</span><small class="ch_additional_info character_version">v1.4</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">阳光下的小镇书屋</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">日常</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="5"><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">林岚</span><small class="ch_additional_info character_version">v1.5</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">最后一班夜航船</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">夜航</span></span></div></div></div></div></div></div></nav></div></div>
<div id="sheld">
<div id="sheldheader" class="fa-solid fa-grip drag-grabber"></div>
<div id="chat">
<div class="mes" mesid="0" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#0</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:16</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p><em>他把装着橘子汽水的纸袋搁在长椅上，抬头看了看海面。</em></p><p><q>等灯塔再亮一次，就闭上眼睛。</q></p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" mesid="1" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#1</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:17</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p>为什么呀？你不会又把冰汽水往我脸上贴吧。</p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" mesid="2" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#2</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:18</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p><em>他笑了，从背后伸出手，掌心躺着一枚小小的白色贝壳。</em></p><p><q>这次不捉弄你。听听看，里面有没有潮声？</q></p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" mesid="3" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#3</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:19</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p>好像真的有。</p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" mesid="4" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#4</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:20</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p><em>晚风吹过，纸袋轻轻响了一声。</em></p><p><q>那就把这片海也带回家吧。</q></p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" mesid="5" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#5</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:21</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p>好呀。那你呢？</p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>
<div class="mes" mesid="6" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#6</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:22</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p><em>远处的灯塔又亮了。</em></p><p><q>我的那一枚，等你下次来的时候给我。</q></p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div></div>
<div id="form_sheld">
<div id="current_chat_tools_panel" class="displayNone"><div class="flex-container flexWrap alignItemsCenter flexGap5"><input type="search" id="current_chat_tools_query" class="text_pole flex1" placeholder="搜索..." inert="" autocomplete="off">
<div id="current_chat_tools_prev" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-chevron-up"></i><span>上一个匹配</span></div>
<div id="current_chat_tools_next" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-chevron-down"></i><span>下一个匹配</span></div>
<div id="current_chat_tools_close" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-xmark"></i><span>关闭</span></div></div><div class="flex-container flexWrap alignItemsCenter flexGap5 marginTop5">
<div id="current_chat_tools_select_all" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-check-double"></i><span>全选</span></div>
<div id="current_chat_tools_select_invert" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-shuffle"></i><span>反选</span></div>
<div id="current_chat_tools_select_clear" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-eraser"></i><span>清空选择</span></div></div><div class="flex-container flexWrap alignItemsCenter flexGap5 marginTop5">
<div id="current_chat_tools_hide" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-eye-slash"></i><span>隐藏消息</span></div>
<div id="current_chat_tools_unhide" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-eye"></i><span>取消隐藏消息</span></div>
<div id="current_chat_tools_delete" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-trash-can"></i><span>删除消息</span></div>
<div id="current_chat_tools_delete_mode" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-list-check"></i><span>删除模式</span></div></div><div class="flex-container flexWrap alignItemsCenter flexGap5 marginTop5"><select id="current_chat_tools_insert_role" class="text_pole" inert=""><option>助手</option><option>用户</option><option>系统</option></select><input type="text" id="current_chat_tools_insert_text" class="text_pole flex1" placeholder="消息文本..." inert="" autocomplete="off"><input type="number" id="current_chat_tools_insert_at" class="text_pole" placeholder="插入到楼层 #" inert="" autocomplete="off">
<div id="current_chat_tools_insert_before" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-arrow-up"></i><span>在上方插入</span></div>
<div id="current_chat_tools_insert_after" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-arrow-down"></i><span>在下方插入</span></div></div>
<div id="current_chat_tools_status" class="text_muted marginTop5">输入关键词以搜索当前聊天消息。</div>
<div id="current_chat_tools_list" class="marginTop5"></div></div>
<div id="dialogue_del_mes">
<div id="dialogue_del_mes_ok" class="menu_button">删除</div>
<div id="dialogue_del_mes_cancel" class="menu_button">取消</div></div>
<div id="send_form" class="__INPUT__">
<div id="file_form" class="wide100p displayNone"><div class="file_attached"><i class="fa-solid fa-file-alt"></i><span class="file_name">File Name</span><span class="file_size">File Size</span><button id="file_form_reset" type="reset" class="menu_button" inert=""><i class="fa fa-times"></i></button></div></div>
<div id="nonQRFormItems">
<div id="leftSendForm" class="alignContentCenter">
<div id="options_button" class="fa-solid fa-bars interactable"></div><div id="extensionsMenuButton" class="fa-solid fa-wand-magic-sparkles interactable"></div></div><textarea id="send_textarea" class="mdHotkeys" placeholder="输入想发送的消息，或输入 /? 获取帮助" inert="" autocomplete="off"></textarea>
<div id="rightSendForm" class="alignContentCenter">
<div id="stscript_continue" class="stscript_btn stscript_continue"><i class="fa-solid fa-play"></i></div>
<div id="stscript_pause" class="stscript_btn stscript_pause"><i class="fa-solid fa-pause"></i></div>
<div id="stscript_stop" class="stscript_btn stscript_stop"><i class="fa-solid fa-stop"></i></div>
<div id="mes_stop" class="mes_stop"><i class="fa-solid fa-circle-stop"></i></div>
<div id="mes_impersonate" class="fa-solid fa-user-secret interactable displayNone"></div>
<div id="mes_continue" class="fa-fw fa-solid fa-arrow-right interactable displayNone"></div>
<div id="send_but" class="fa-solid fa-paper-plane interactable"></div></div></div></div></div></div>
</body>
`,a=`/* Local native preview only, derived from Luker 15a9c93e. AGPL-3.0; see NOTICE.md and LICENSE. */

/* css/fontawesome.min.css */
/*!
 * Font Awesome Free 6.5.2 by @fontawesome - https://fontawesome.com
 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)
 * Copyright 2024 Fonticons, Inc.
 */
.fa{font-family:var(--fa-style-family,"StarPort Symbols");font-weight:var(--fa-style,900)}.fa,.fa-brands,.fa-classic,.fa-regular,.fa-sharp,.fa-solid,.fab,.far,.fas{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;display:var(--fa-display,inline-block);font-style:normal;font-variant:normal;line-height:1;text-rendering:auto}.fa-classic,.fa-regular,.fa-solid,.far,.fas{font-family:"StarPort Symbols"}.fa-brands,.fab{font-family:"Font Awesome 6 Brands"}.fa-1x{font-size:1em}.fa-2x{font-size:2em}.fa-3x{font-size:3em}.fa-4x{font-size:4em}.fa-5x{font-size:5em}.fa-6x{font-size:6em}.fa-7x{font-size:7em}.fa-8x{font-size:8em}.fa-9x{font-size:9em}.fa-10x{font-size:10em}.fa-2xs{font-size:.625em;line-height:.1em;vertical-align:.225em}.fa-xs{font-size:.75em;line-height:.08333em;vertical-align:.125em}.fa-sm{font-size:.875em;line-height:.07143em;vertical-align:.05357em}.fa-lg{font-size:1.25em;line-height:.05em;vertical-align:-.075em}.fa-xl{font-size:1.5em;line-height:.04167em;vertical-align:-.125em}.fa-2xl{font-size:2em;line-height:.03125em;vertical-align:-.1875em}.fa-fw{text-align:center;width:1.25em}.fa-ul{list-style-type:none;margin-left:var(--fa-li-margin,2.5em);padding-left:0}.fa-ul>li{position:relative}.fa-li{left:calc(var(--fa-li-width, 2em)*-1);position:absolute;text-align:center;width:var(--fa-li-width,2em);line-height:inherit}.fa-border{border-radius:var(--fa-border-radius,.1em);border:var(--fa-border-width,.08em) var(--fa-border-style,solid) var(--fa-border-color,#eee);padding:var(--fa-border-padding,.2em .25em .15em)}.fa-pull-left{float:left;margin-right:var(--fa-pull-margin,.3em)}.fa-pull-right{float:right;margin-left:var(--fa-pull-margin,.3em)}.fa-beat{-webkit-animation-name:fa-beat;animation-name:fa-beat;-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,ease-in-out);animation-timing-function:var(--fa-animation-timing,ease-in-out)}.fa-bounce{-webkit-animation-name:fa-bounce;animation-name:fa-bounce;-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,cubic-bezier(.28,.84,.42,1));animation-timing-function:var(--fa-animation-timing,cubic-bezier(.28,.84,.42,1))}.fa-fade{-webkit-animation-name:fa-fade;animation-name:fa-fade;-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1));animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1))}.fa-beat-fade,.fa-fade{-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s)}.fa-beat-fade{-webkit-animation-name:fa-beat-fade;animation-name:fa-beat-fade;-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1));animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1))}.fa-flip{-webkit-animation-name:fa-flip;animation-name:fa-flip;-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,ease-in-out);animation-timing-function:var(--fa-animation-timing,ease-in-out)}.fa-shake{-webkit-animation-name:fa-shake;animation-name:fa-shake;-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,linear);animation-timing-function:var(--fa-animation-timing,linear)}.fa-shake,.fa-spin{-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal)}.fa-spin{-webkit-animation-name:fa-spin;animation-name:fa-spin;-webkit-animation-duration:var(--fa-animation-duration,2s);animation-duration:var(--fa-animation-duration,2s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,linear);animation-timing-function:var(--fa-animation-timing,linear)}.fa-spin-reverse{--fa-animation-direction:reverse}.fa-pulse,.fa-spin-pulse{-webkit-animation-name:fa-spin;animation-name:fa-spin;-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,steps(8));animation-timing-function:var(--fa-animation-timing,steps(8))}@media (prefers-reduced-motion:reduce){.fa-beat,.fa-beat-fade,.fa-bounce,.fa-fade,.fa-flip,.fa-pulse,.fa-shake,.fa-spin,.fa-spin-pulse{-webkit-animation-delay:-1ms;animation-delay:-1ms;-webkit-animation-duration:1ms;animation-duration:1ms;-webkit-animation-iteration-count:1;animation-iteration-count:1;-webkit-transition-delay:0s;transition-delay:0s;-webkit-transition-duration:0s;transition-duration:0s}}@-webkit-keyframes fa-beat{0%,90%{-webkit-transform:scale(1);transform:scale(1)}45%{-webkit-transform:scale(var(--fa-beat-scale,1.25));transform:scale(var(--fa-beat-scale,1.25))}}@keyframes fa-beat{0%,90%{-webkit-transform:scale(1);transform:scale(1)}45%{-webkit-transform:scale(var(--fa-beat-scale,1.25));transform:scale(var(--fa-beat-scale,1.25))}}@-webkit-keyframes fa-bounce{0%{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}10%{-webkit-transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0);transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0)}30%{-webkit-transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em));transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em))}50%{-webkit-transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0);transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0)}57%{-webkit-transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em));transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em))}64%{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}to{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}}@keyframes fa-bounce{0%{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}10%{-webkit-transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0);transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0)}30%{-webkit-transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em));transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em))}50%{-webkit-transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0);transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0)}57%{-webkit-transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em));transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em))}64%{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}to{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}}@-webkit-keyframes fa-fade{50%{opacity:var(--fa-fade-opacity,.4)}}@keyframes fa-fade{50%{opacity:var(--fa-fade-opacity,.4)}}@-webkit-keyframes fa-beat-fade{0%,to{opacity:var(--fa-beat-fade-opacity,.4);-webkit-transform:scale(1);transform:scale(1)}50%{opacity:1;-webkit-transform:scale(var(--fa-beat-fade-scale,1.125));transform:scale(var(--fa-beat-fade-scale,1.125))}}@keyframes fa-beat-fade{0%,to{opacity:var(--fa-beat-fade-opacity,.4);-webkit-transform:scale(1);transform:scale(1)}50%{opacity:1;-webkit-transform:scale(var(--fa-beat-fade-scale,1.125));transform:scale(var(--fa-beat-fade-scale,1.125))}}@-webkit-keyframes fa-flip{50%{-webkit-transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg));transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg))}}@keyframes fa-flip{50%{-webkit-transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg));transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg))}}@-webkit-keyframes fa-shake{0%{-webkit-transform:rotate(-15deg);transform:rotate(-15deg)}4%{-webkit-transform:rotate(15deg);transform:rotate(15deg)}8%,24%{-webkit-transform:rotate(-18deg);transform:rotate(-18deg)}12%,28%{-webkit-transform:rotate(18deg);transform:rotate(18deg)}16%{-webkit-transform:rotate(-22deg);transform:rotate(-22deg)}20%{-webkit-transform:rotate(22deg);transform:rotate(22deg)}32%{-webkit-transform:rotate(-12deg);transform:rotate(-12deg)}36%{-webkit-transform:rotate(12deg);transform:rotate(12deg)}40%,to{-webkit-transform:rotate(0deg);transform:rotate(0deg)}}@keyframes fa-shake{0%{-webkit-transform:rotate(-15deg);transform:rotate(-15deg)}4%{-webkit-transform:rotate(15deg);transform:rotate(15deg)}8%,24%{-webkit-transform:rotate(-18deg);transform:rotate(-18deg)}12%,28%{-webkit-transform:rotate(18deg);transform:rotate(18deg)}16%{-webkit-transform:rotate(-22deg);transform:rotate(-22deg)}20%{-webkit-transform:rotate(22deg);transform:rotate(22deg)}32%{-webkit-transform:rotate(-12deg);transform:rotate(-12deg)}36%{-webkit-transform:rotate(12deg);transform:rotate(12deg)}40%,to{-webkit-transform:rotate(0deg);transform:rotate(0deg)}}@-webkit-keyframes fa-spin{0%{-webkit-transform:rotate(0deg);transform:rotate(0deg)}to{-webkit-transform:rotate(1turn);transform:rotate(1turn)}}@keyframes fa-spin{0%{-webkit-transform:rotate(0deg);transform:rotate(0deg)}to{-webkit-transform:rotate(1turn);transform:rotate(1turn)}}.fa-rotate-90{-webkit-transform:rotate(90deg);transform:rotate(90deg)}.fa-rotate-180{-webkit-transform:rotate(180deg);transform:rotate(180deg)}.fa-rotate-270{-webkit-transform:rotate(270deg);transform:rotate(270deg)}.fa-flip-horizontal{-webkit-transform:scaleX(-1);transform:scaleX(-1)}.fa-flip-vertical{-webkit-transform:scaleY(-1);transform:scaleY(-1)}.fa-flip-both,.fa-flip-horizontal.fa-flip-vertical{-webkit-transform:scale(-1);transform:scale(-1)}.fa-rotate-by{-webkit-transform:rotate(var(--fa-rotate-angle,0));transform:rotate(var(--fa-rotate-angle,0))}.fa-stack{display:inline-block;height:2em;line-height:2em;position:relative;vertical-align:middle;width:2.5em}.fa-stack-1x,.fa-stack-2x{left:0;position:absolute;text-align:center;width:100%;z-index:var(--fa-stack-z-index,auto)}.fa-stack-1x{line-height:inherit}.fa-stack-2x{font-size:2em}.fa-inverse{color:var(--fa-inverse,#fff)}

.fa-0:before{content:"\\30"}.fa-trash-alt:before,.fa-trash-can:before{content:"\\f2ed"}.fa-file-alt:before,.fa-file-lines:before,.fa-file-text:before{content:"\\f15c"}.fa-flag-checkered:before{content:"\\f11e"}.fa-pencil-alt:before,.fa-pencil:before{content:"\\f303"}.fa-cut:before,.fa-scissors:before{content:"\\f0c4"}.fa-bars:before,.fa-navicon:before{content:"\\f0c9"}.fa-film:before{content:"\\f008"}.fa-lightbulb:before{content:"\\f0eb"}.fa-circle-exclamation:before,.fa-exclamation-circle:before{content:"\\f06a"}.fa-chevron-circle-down:before,.fa-circle-chevron-down:before{content:"\\f13a"}.fa-flag:before{content:"\\f024"}.fa-ghost:before{content:"\\f6e2"}.fa-paint-brush:before,.fa-paintbrush:before{content:"\\f1fc"}.fa-lock:before{content:"\\f023"}.fa-edit:before,.fa-pen-to-square:before{content:"\\f044"}.fa-eye-slash:before{content:"\\f070"}.fa-chevron-up:before{content:"\\f077"}.fa-bookmark:before{content:"\\f02e"}.fa-bullhorn:before{content:"\\f0a1"}.fa-expand-arrows-alt:before,.fa-maximize:before{content:"\\f31e"}.fa-random:before,.fa-shuffle:before{content:"\\f074"}.fa-unlock:before{content:"\\f09c"}.fa-image:before{content:"\\f03e"}.fa-compress-arrows-alt:before,.fa-minimize:before{content:"\\f78c"}.fa-check-circle:before,.fa-circle-check:before{content:"\\f058"}.fa-circle-stop:before,.fa-stop-circle:before{content:"\\f28d"}.fa-arrow-right-to-file:before,.fa-file-import:before{content:"\\f56f"}.fa-pause:before{content:"\\f04c"}.fa-address-card:before,.fa-contact-card:before,.fa-vcard:before{content:"\\f2bb"}.fa-cloud-arrow-down:before,.fa-cloud-download-alt:before,.fa-cloud-download:before{content:"\\f0ed"}.fa-atlas:before,.fa-book-atlas:before{content:"\\f558"}.fa-language:before{content:"\\f1ab"}.fa-arrow-right:before{content:"\\f061"}.fa-poll-h:before,.fa-square-poll-horizontal:before{content:"\\f682"}.fa-circle-question:before,.fa-question-circle:before{content:"\\f059"}.fa-code-branch:before{content:"\\f126"}.fa-panorama:before{content:"\\e209"}.fa-eye:before{content:"\\f06e"}.fa-floppy-disk:before,.fa-save:before{content:"\\f0c7"}.fa-user-cog:before,.fa-user-gear:before{content:"\\f4fe"}.fa-trash:before{content:"\\f1f8"}.fa-cubes:before{content:"\\f1b3"}.fa-user-secret:before{content:"\\f21b"}.fa-table-cells-large:before,.fa-th-large:before{content:"\\f009"}.fa-paperclip:before{content:"\\f0c6"}.fa-circle-info:before,.fa-info-circle:before{content:"\\f05a"}.fa-check-double:before{content:"\\f560"}.fa-sliders-h:before,.fa-sliders:before{content:"\\f1de"}.fa-flask:before{content:"\\f0c3"}.fa-stop:before{content:"\\f04d"}.fa-ellipsis-h:before,.fa-ellipsis:before{content:"\\f141"}.fa-arrow-down:before{content:"\\f063"}.fa-eraser:before{content:"\\f12d"}.fa-chain:before,.fa-link:before{content:"\\f0c1"}.fa-play:before{content:"\\f04b"}.fa-font:before{content:"\\f031"}.fa-magnifying-glass:before,.fa-search:before{content:"\\f002"}.fa-chevron-down:before{content:"\\f078"}.fa-list-dots:before,.fa-list-ul:before{content:"\\f0ca"}.fa-ranking-star:before{content:"\\e561"}.fa-arrow-up:before{content:"\\f062"}.fa-list-check:before,.fa-tasks:before{content:"\\f0ae"}.fa-copy:before{content:"\\f0c5"}.fa-grip-horizontal:before,.fa-grip:before{content:"\\f58d"}.fa-add:before,.fa-plus:before{content:"\\2b"}.fa-close:before,.fa-multiply:before,.fa-remove:before,.fa-times:before,.fa-xmark:before{content:"\\f00d"}.fa-photo-film:before,.fa-photo-video:before{content:"\\f87c"}.fa-chevron-left:before{content:"\\f053"}.fa-chevron-right:before{content:"\\f054"}.fa-face-smile:before,.fa-smile:before{content:"\\f118"}.fa-clock-rotate-left:before,.fa-history:before{content:"\\f1da"}.fa-arrow-right-from-file:before,.fa-file-export:before{content:"\\f56e"}.fa-music:before{content:"\\f001"}.fa-plug-circle-exclamation:before{content:"\\e55d"}.fa-file-circle-plus:before{content:"\\e494"}.fa-user-plus:before{content:"\\f234"}.fa-check:before{content:"\\f00c"}.fa-exclamation-triangle:before,.fa-triangle-exclamation:before,.fa-warning:before{content:"\\f071"}.fa-paper-plane:before{content:"\\f1d8"}.fa-users-cog:before,.fa-users-gear:before{content:"\\f509"}
.fa-sr-only,.fa-sr-only-focusable:not(:focus),.sr-only,.sr-only-focusable:not(:focus){position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}

/* css/solid.min.css */
/*!
 * Font Awesome Free 6.5.2 by @fontawesome - https://fontawesome.com
 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)
 * Copyright 2024 Fonticons, Inc.
 */
:host,:root{--fa-style-family-classic:"StarPort Symbols";--fa-font-solid:normal 900 1em/1 "StarPort Symbols"}.fa-solid,.fas{font-weight:900}

/* style.css */
@charset "UTF-8";























:root {
    interpolate-size: allow-keywords;
    --doc-height: 100dvh;
    --transparent: rgba(0, 0, 0, 0);

    --black30a: rgba(0, 0, 0, 0.3);
    --black50a: rgba(0, 0, 0, 0.5);
    --black60a: rgba(0, 0, 0, 0.6);
    --black70a: rgba(0, 0, 0, 0.7);
    --black90a: rgba(0, 0, 0, 0.9);
    --black100: rgba(0, 0, 0, 1);

    --white20a: rgba(255, 255, 255, 0.2);
    --white30a: rgba(255, 255, 255, 0.3);
    --white50a: rgba(255, 255, 255, 0.5);
    --white60a: rgba(255, 255, 255, 0.6);
    --white70a: rgba(255, 255, 255, 0.7);
    --white100: rgba(255, 255, 255, 1);

    --grey10: rgb(25, 25, 25);
    --grey30: rgb(75, 75, 75);
    --grey50: rgb(125, 125, 125);
    --grey5020a: rgba(125, 125, 125, 0.2);
    --grey5050a: rgba(125, 125, 125, 0.5);
    --grey70: rgb(175, 175, 175);
    --grey75: rgb(190, 190, 190);

    --grey30a: rgba(50, 50, 50, 0.3);
    --grey7070a: rgba(175, 175, 175, 0.7);

    --fullred: rgba(255, 0, 0, 1);
    --crimson70a: rgba(100, 0, 0, 0.7);
    --crimson-hover: rgba(150, 50, 50, 0.5);
    --okGreen70a: rgba(0, 100, 0, 0.7);
    --cobalt30a: rgba(100, 100, 255, 0.3);
    --greyCAIbg: rgb(36, 36, 37);
    --ivory: rgb(220, 220, 210);
    --golden: rgb(248, 211, 0);
    --warning: rgba(255, 0, 0, 0.9);
    --active: rgb(88, 182, 0);
    --preferred: rgb(244, 67, 54);

    --interactable-outline-color: var(--white100);
    --interactable-outline-color-faint: var(--white20a);

    --reasoning-body-color: var(--SmartThemeEmColor);
    --reasoning-em-color: color-mix(in srgb, var(--SmartThemeEmColor) 67%, var(--SmartThemeBlurTintColor) 33%);
    --reasoning-saturation: 0.5;



    --SmartThemeBodyColor: rgb(220, 220, 210);
    --SmartThemeEmColor: rgb(145, 145, 145);
    --SmartThemeUnderlineColor: rgb(188, 231, 207);
    --SmartThemeQuoteColor: rgb(225, 138, 36);

    --SmartThemeBlurTintColor: rgba(23, 23, 23, 1);
    --SmartThemeChatTintColor: rgba(23, 23, 23, 1);
    --SmartThemeUserMesBlurTintColor: rgba(0, 0, 0, 0.3);
    --SmartThemeBotMesBlurTintColor: rgba(60, 60, 60, 0.3);
    --SmartThemeBlurStrength: calc(var(--blurStrength) * 1px);
    --SmartThemeBackdropFilter: blur(var(--SmartThemeBlurStrength));
    --SmartThemeBackdropFilter2x: blur(calc(var(--SmartThemeBlurStrength) * 2));
    --SmartThemeShadowColor: rgba(0, 0, 0, 0.5);
    --SmartThemeBorderColor: rgba(0, 0, 0, 0.5);
    --SmartThemeCheckboxBgColorR: 220;
    --SmartThemeCheckboxBgColorG: 220;
    --SmartThemeCheckboxBgColorB: 210;
    --SmartThemeCheckboxTickColorValue: calc(((((var(--SmartThemeCheckboxBgColorR) * 299) + (var(--SmartThemeCheckboxBgColorG) * 587) + (var(--SmartThemeCheckboxBgColorB) * 114)) / 1000) - 128) * -1000);
    --SmartThemeCheckboxTickColor: rgb(var(--SmartThemeCheckboxTickColorValue),
            var(--SmartThemeCheckboxTickColorValue),
            var(--SmartThemeCheckboxTickColorValue));


    --sheldWidth: 50vw;


    --fontScale: 1;
    --mainFontSize: calc(var(--fontScale) * 15px);
    --mainFontFamily: "Noto Sans", sans-serif;
    --monoFontFamily: 'Noto Sans Mono', 'Courier New', Consolas, monospace;


    --blurStrength: 10;


    --shadowWidth: 2;


    --bottomFormBlockPadding: calc(var(--mainFontSize) / 2.5);
    --bottomFormIconSize: calc(var(--mainFontSize) * 1.9);
    --bottomFormBlockSize: calc(var(--bottomFormIconSize) + var(--bottomFormBlockPadding));


    --topBarIconSize: calc(var(--mainFontSize) * 2);
    --topBarBlockSize: calc(var(--topBarIconSize) + var(--topBarBlockPadding));
    --topBarBlockPadding: calc(var(--mainFontSize) / 3);


    --tool-cool-color-picker-btn-bg: transparent;
    --tool-cool-color-picker-btn-border-color: transparent;

    --mes-right-spacing: 30px;

    --avatar-base-height: 50px;
    --avatar-base-width: 50px;
    --avatar-base-border-radius: 2px;
    --avatar-base-border-radius-round: 50%;
    --avatar-base-border-radius-rounded: 10px;
    --inline-avatar-small-factor: 0.6;

    --animation-duration: 125ms;
    --animation-duration-2x: calc(var(--animation-duration) * 2);
    --animation-duration-3x: calc(var(--animation-duration) * 3);
    --animation-duration-slow: var(--animation-duration-3x);
}

* {
    box-sizing: border-box;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
    -moz-osx-font-smoothing: grayscale;
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
}

html {

    -webkit-transform: translateZ(0);
    -webkit-backface-visibility: hidden;
    -webkit-perspective: 1000;

    overflow: hidden;
    overflow: clip;
}

body {
    margin: 0;
    padding: 0;
    width: 100%;

    height: 100vh;
    height: 100dvh;
    height: var(--doc-height);
    background-color: var(--SmartThemeBlurTintColor);
    background-repeat: no-repeat;
    background-attachment: fixed;
    background-size: cover;
    font-family: var(--mainFontFamily);
    font-size: var(--mainFontSize);
    color: var(--SmartThemeBodyColor);
    overflow: hidden;
    color-scheme: only light;
}

::-webkit-scrollbar {
    width: 0.7rem;
    scrollbar-gutter: stable;
}

::-webkit-scrollbar-track {
    cursor: default;
}

::-webkit-scrollbar-track:hover {

    background-color: rgba(126, 126, 126, 0.2);
}

::-webkit-scrollbar-thumb {
    cursor: grab;
}

::-webkit-scrollbar-thumb:active {
    cursor: grabbing;
}

.scrollY {
    overflow-y: auto !important;
}

::-webkit-scrollbar-thumb:vertical {
    background-color: var(--grey7070a);
    box-shadow: inset 0 0 0 1px var(--black50a);
    border-radius: 10px;
    background-clip: content-box;
    border: 2px solid transparent;
    min-height: 40px;
}

body.movingUI ::-webkit-scrollbar-thumb:vertical {
    border-top: 20px solid transparent;
}

::-webkit-scrollbar-thumb:horizontal {
    background-color: var(--grey7070a);
    box-shadow: inset 0 0 0 1px var(--black50a);
    border-radius: 10px;
    background-clip: content-box;
    border: 2px solid transparent;
    min-width: 40px;
}

::-webkit-scrollbar-corner {
    background-color: transparent;
}

table.responsiveTable {
    width: 100%;
    margin: 10px 0;
}

.responsiveTable tr {
    display: flex;
}

.responsiveTable,
.responsiveTable th,
.responsiveTable td {
    flex: 1;
    border: 1px solid;
    border-collapse: collapse;
    word-break: break-all;
    padding: 5px;
}

.hidden,
.hiddenByScroll {
    visibility: hidden !important;
}

.animated {
    -webkit-animation-duration: var(--animation-duration, 3s) !important;
    animation-duration: var(--animation-duration, 3s) !important;
    -webkit-animation-fill-mode: both !important;
    animation-fill-mode: both !important;
    box-shadow: inset 0 0 5px var(--SmartThemeQuoteColor);
}

.flash {
    animation-name: flash;
}

.has_hover_label .label_icon {
    transition: opacity var(--animation-duration) ease, max-width var(--animation-duration) ease;
}

.has_hover_label .label {
    transition: opacity var(--animation-duration-slow) ease, max-width var(--animation-duration-slow) ease;

    margin-left: -5px;
}

.has_hover_label .label_icon,
.has_hover_label .label {
    transition-delay: var(--animation-duration-slow);
}

.has_hover_label.fast .label_icon,
.has_hover_label.fast .label {
    transition-delay: var(--animation-duration);
}

.has_hover_label .label_icon,
.has_hover_label:hover .label {
    opacity: 1;
    max-width: 100px;
}

.has_hover_label:hover .label_icon,
.has_hover_label .label {
    opacity: 0;
    max-width: 0;
    overflow: hidden;
}



.interactable {
    border-radius: 5px;
}


.interactable:focus-visible {
    outline: 1px solid var(--interactable-outline-color);
}


.tag.interactable:focus-visible {
    outline-offset: -1px;
}


select:focus-visible,
input:focus-visible,
textarea:focus-visible {
    outline: 1px solid var(--interactable-outline-color-faint);
}

input[type='checkbox']:focus-visible {
    outline: 1px solid var(--interactable-outline-color);
}


.dragover {
    filter: brightness(1.1) saturate(1.0);
    outline: 3px dashed var(--SmartThemeBorderColor);
    animation: pulse var(--animation-duration-3x) infinite alternate;
}

.dragover.no_animation {
    animation: none;
}

.tokenItemizingSubclass {
    font-size: calc(var(--mainFontSize) * 0.8);
    color: var(--SmartThemeEmColor);
}

.tokenItemizingMaintext {
    font-size: calc(var(--mainFontSize) * 0.8);
}

.tokenGraph {
    border-radius: 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    max-height: 100%;
    overflow: hidden;
}

.fa-solid::before,
.fa-regular::before {
    vertical-align: middle;
    text-align: center;
}

.fa-lock.right_menu_button,
.fa-unlock.right_menu_button {
    padding: 2px 4px;
}

.text_muted {
    font-size: calc(var(--mainFontSize) - 0.2em);
    color: var(--SmartThemeBodyColor);
    opacity: 0.7;
}

.mes[is_system="true"][ch_name="Luker System"] .mes_text br,
.mes[is_system="true"][ch_name="SillyTavern System"] .mes_text br {
    display: none;
}

.mes[is_system="true"] .avatar {
    opacity: 0.9;
    filter: grayscale(25%);
}

.mes_text table,
.mes_reasoning table {
    border-spacing: 0;
    border-collapse: collapse;
    margin-bottom: 10px;
}

.mes_text td,
.mes_text th,
.mes_reasoning td,
.mes_reasoning th {
    border: 1px solid;
    border-collapse: collapse;
    padding: 0.25em;
}

.mes_text p,
.mes_reasoning p {
    margin-top: 0;
    margin-bottom: 10px;
}

.mes_text p:last-child,
.mes_reasoning p:last-child {
    margin-bottom: 0;
}

.mes_text li tt,
.mes_reasoning li tt {
    display: inline-block;
}

.mes_text ol,
.mes_text ul,
.mes_reasoning ol,
.mes_reasoning ul {
    margin-top: 5px;
    margin-bottom: 5px;
}

.mes_text br,
.mes_bias br,
.mes_reasoning br {
    content: ' ';
}

.mes_bias {
    display: block;
    font-size: calc(var(--mainFontSize) - 0.1rem);
    font-weight: 500;
    color: var(--SmartThemeQuoteColor);
}

.mes_reasoning {
    display: block;
    border-left: 2px solid var(--reasoning-body-color);
    border-radius: 2px;
    padding: 5px;
    padding-left: 14px;
    margin-bottom: 0.5em;
    overflow-y: auto;
    color: hsl(from var(--reasoning-body-color) h calc(s * var(--reasoning-saturation)) l);
}

.mes_reasoning_details {
    margin-right: var(--mes-right-spacing);
}

.mes_reasoning_details .mes_reasoning_summary {
    list-style: none;
    margin-right: calc(var(--mes-right-spacing) * -1);
}

.mes_reasoning_details summary::-webkit-details-marker {
    display: none;
}

.mes_reasoning *:last-child {
    margin-bottom: 0;
}

.mes_reasoning_header_block {
    flex-grow: 1;
}

.mes_reasoning_header {
    cursor: pointer;
    position: relative;
    user-select: none;
    margin: 0.5em 2px;
    padding: 7px 14px;
    padding-right: calc(0.7em + 14px);
    border-radius: 5px;
    background-color: var(--grey30);
    font-size: calc(var(--mainFontSize) * 0.9);
    align-items: baseline;
}

.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_header {
    cursor: default;
}


.mes_reasoning_header>.icon-svg {
    display: none;
}

@supports not selector(:has(*)) {
    .mes_reasoning_details {
        display: none !important;
    }
}

.mes_bias:empty,
.mes:not(.reasoning) .mes_reasoning_details,
.mes_reasoning_details:not([open]) .mes_reasoning_actions,
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning,
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning_header,
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning_actions .mes_button:not(.edit_button),
.mes_reasoning_details:not(:has(.reasoning_edit_textarea)) .mes_reasoning_actions .edit_button,
.mes_block:has(.edit_textarea):has(.reasoning_edit_textarea) .mes_reasoning_actions,
.mes.reasoning:has(.mes_reasoning_details[data-has-content="true"]) .mes_edit_add_reasoning,
.mes:has(.mes_reasoning_details .reasoning_edit_textarea) .mes_edit_add_reasoning,
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_arrow,
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning,
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_copy {
    display: none;
}

.mes[data-reasoning-state="hidden"] .mes_edit_add_reasoning {
    background-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 33%, var(--SmartThemeBlurTintColor) 66%);
}


#chat:not([data-show-hidden-reasoning="true"]) .mes_reasoning_details:not([data-has-content="true"]):not(:has(.reasoning_edit_textarea)) {
    display: none;
}

.mes_reasoning_details .mes_reasoning_arrow {
    position: absolute;
    top: 50%;
    right: 7px;
    transform: translateY(-50%);
    font-size: calc(var(--mainFontSize) * 0.7);
    width: calc(var(--mainFontSize) * 0.7);
    height: calc(var(--mainFontSize) * 0.7);
}

.mes_reasoning_details:not([open]) .mes_reasoning_arrow {
    transform: translateY(-50%) rotate(180deg);
}

.mes_reasoning_summary>span {
    margin-left: 0.5em;
}

.mes_text i,
.mes_text em {
    color: var(--SmartThemeEmColor);
}

.mes_reasoning i,
.mes_reasoning em {
    color: hsl(from var(--reasoning-em-color) h calc(s * var(--reasoning-saturation)) l);
}

.mes_text q i,
.mes_text q em {
    color: inherit;
}

.mes_reasoning q i,
.mes_reasoning q em {
    color: hsl(from var(--SmartThemeQuoteColor) h calc(s * var(--reasoning-saturation)) l);
}

.mes_text u {
    color: var(--SmartThemeUnderlineColor);
}

.mes_reasoning u {
    color: hsl(from var(--SmartThemeUnderlineColor) h calc(s * var(--reasoning-saturation)) l);
}

.mes_text q {
    color: var(--SmartThemeQuoteColor);
}

.mes_reasoning q {
    color: hsl(from var(--SmartThemeQuoteColor) h calc(s * var(--reasoning-saturation)) l);
}

.mes_text font[color] em,
.mes_text font[color] i,
.mes_text font[color] u,
.mes_text font[color] q,
.mes_reasoning font[color] em,
.mes_reasoning font[color] i,
.mes_reasoning font[color] u,
.mes_reasoning font[color] q {
    color: inherit;
}

.mes_text rp {
    display: block;
}

.mes_text blockquote,
.mes_reasoning blockquote {
    border-left: 3px solid var(--SmartThemeQuoteColor);
    padding-left: 10px;
    background-color: var(--black30a);
    margin: 0;
}

.mes_text strong em,
.mes_text strong,
.mes_text h2,
.mes_text h1,
.mes_reasoning strong em,
.mes_reasoning strong,
.mes_reasoning h2,
.mes_reasoning h1 {
    font-weight: bold;
}

.mes_text pre code,
.mes_reasoning pre code {
    position: relative;
    display: block;
    overflow-x: auto;
    padding: 1em;
}

.mes_text img:not(.mes_img),
.mes_reasoning img:not(.mes_img) {
    max-width: 100%;
    max-height: var(--doc-height);
}

.mes_reasoning_details[data-state="thinking"] .mes_reasoning .text_segment,
.mes_text .text_segment {
    animation-name: fade-in;
    animation-timing-function: ease-in-out;

    animation-duration: 300ms;
}

.mes .mes_timer,
.mes .mesIDDisplay,
.mes .tokenCounterDisplay {
    cursor: default;
    opacity: 0.7;
    font-size: calc(var(--mainFontSize) * 0.9);
    font-weight: 600;
    text-align: center;
}

.mes_translate,
.sd_message_gen,
.sd_illustration_gen,
.mes_ghost,
.mes_narrate {
    display: none;
}

.mes[is_system="true"] .mes_hide {
    display: none;
}

.mes[is_system="false"] .mes_unhide {
    display: none;
}

.mes[is_system="true"] .mes_ghost {
    display: flex;
}

.mes .mes_media_gallery,
.mes .mes_media_list {
    display: none;
}

.mes[data-media-display="gallery"] .mes_media_gallery,
.mes[data-media-display="list"] .mes_media_list {
    display: flex;
}

small {
    color: var(--SmartThemeBodyColor);
    opacity: 0.7;
}

.mes.smallSysMes {
    padding: 5px !important;
    font-size: calc(var(--mainFontSize)* 0.9);
    text-align: center;
}

.mes.smallSysMes pre {
    text-align: initial;
    word-break: break-all;
    margin-top: 5px;
}

.mes.smallSysMes summary {
    cursor: pointer;
}

.mes.smallSysMes .mes_text p:last-child {
    margin: 0;
}

.mes.smallSysMes .mes_text {
    padding: 0 !important;
    text-align: center;
}

.mes.smallSysMes .mes_block {
    margin-right: unset !important;
}

.mes.smallSysMes:not(:has(.edit_textarea)) .ch_name {
    display: none;
}

.mes.smallSysMes .mesAvatarWrapper {
    display: none;
    height: unset;
    min-height: unset;
}

code {
    font-family: var(--monoFontFamily);
    white-space: pre-wrap;

    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    background-color: var(--black70a);
    padding: 0 3px;

    line-height: var(--mainFontSize);
    color: var(--white70a);
}

kbd {
    display: inline-block;
    padding: 2px 4px;
    font-family: var(--monoFontFamily);
    white-space: nowrap;

    background-color: rgba(255, 255, 255, 0.9);
    color: #333;
    border: 1px solid #b4b4b4;
    border-radius: 3px;
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.2), 0 2px 0 0 rgba(255, 255, 255, 0.7) inset;
    font-size: 90%;
    line-height: 1;
}

samp {
    display: block;
    font-family: var(--monoFontFamily);
    white-space: pre-wrap;
    text-align: start;
    justify-content: left;
}

hr {
    background-image: linear-gradient(90deg, var(--transparent), var(--SmartThemeBodyColor), var(--transparent));
    margin: 5px 0;
    height: 1px;
    min-height: 1px;
    border: 0;
    opacity: 0.2;
}

#version_display {
    padding: 5px;
    opacity: 0.8;
}



#top-bar {
    width: var(--sheldWidth);
    margin: 0 auto;
    left: 0;
    right: 0;
    display: inline-block;
    height: var(--bottomFormBlockSize);
    position: absolute;

    box-shadow: 0 2px 20px 0 var(--black70a);
    backdrop-filter: var(--SmartThemeBackdropFilter);
    background-color: var(--SmartThemeBlurTintColor);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);
    z-index: 3005;
}

#sheld {
    display: flex;
    flex-direction: column;

    height: calc(var(--doc-height) - var(--topBarBlockSize) - 1px);
    max-height: calc(var(--doc-height) - var(--topBarBlockSize) - 1px);
    overflow-x: hidden;

    position: absolute;
    left: calc((100vw - var(--sheldWidth))/2);
    left: calc((100dvw - var(--sheldWidth))/2);
    top: var(--topBarBlockSize);
    margin: 0 auto;
    left: 0;
    right: 0;
    z-index: 30;
    min-height: 100px;
    min-width: 100px;
    width: var(--sheldWidth);
}

.drag-grabber {
    position: absolute;

    margin: 0px 5px;
    color: var(--SmartThemeBodyColor);
    z-index: 2000;
    text-align: center;

    vertical-align: middle;
    right: 0px;
    top: 0px;
    opacity: 0.5;
    cursor: grab;

    cursor: -moz-grab;
    cursor: -webkit-grab;
    display: none;
    filter: drop-shadow(0px 0px 0px black);
    transition: all var(--animation-duration-2x);
    font-size: calc(var(--mainFontSize)*1.3);
}

.drag-grabber:hover {
    opacity: 1;
}

body .panelControlBar {
    position: absolute;
    right: 5px;
    top: 5px;
    z-index: 2000;
    min-width: 55px;
    justify-content: flex-end;
    gap: 0px;
    transition: all var(--animation-duration-2x);
}

.zoomed_avatar .panelControlBar {
    opacity: 0;
}

.zoomed_avatar:hover .panelControlBar {
    opacity: 1;
}

.panelControlBar .drag-grabber {
    position: unset;
}

#sheldheader:active {
    cursor: grabbing;
    cursor: -moz-grabbing;
    cursor: -webkit-grabbing;
}

.pull-tab {
    height: 10px;
    width: 10px;
    background-color: var(--SmartThemeEmColor);
    position: absolute;
    bottom: 0px;
    right: 0px;
    pointer-events: none;
    z-index: 2001;
}

#chat {
    max-height: calc(var(--doc-height) - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));
    overflow-x: hidden;
    padding-bottom: 0;
    overflow-y: scroll;
    display: flex;
    bottom: 10px;

    backdrop-filter: var(--SmartThemeBackdropFilter);
    background-color: var(--SmartThemeChatTintColor);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
    flex-direction: column;
    z-index: 30;
    flex-grow: 1;
}

#form_sheld {
    white-space: nowrap;
    width: 100%;
    margin: 1px auto 0 auto;
    z-index: 30;
}

#current_chat_tools_panel {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-bottom: 1px;
    padding: 8px;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px 10px 0 0;
    background-color: var(--SmartThemeBlurTintColor);
    backdrop-filter: var(--SmartThemeBackdropFilter);
    white-space: normal;
}

#current_chat_tools_query {
    min-width: 220px;
}

#current_chat_tools_insert_role {
    min-width: 120px;
}

#current_chat_tools_insert_at {
    width: 110px;
}

#current_chat_tools_panel .chat_tools_button.menu_button {
    width: fit-content;
    white-space: nowrap;
    margin: 0;
}

#current_chat_tools_panel .chat_tools_button.menu_button.disabled {
    pointer-events: none;
}

#current_chat_tools_list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-height: 260px;
    overflow-y: auto;
    padding-right: 2px;
}

.current_chat_tools_list_item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 6px;
    background-color: var(--SmartThemeChatTintColor);
    padding: 6px 8px;
    white-space: normal;
    cursor: pointer;
}

.current_chat_tools_list_item.selected {
    border-color: var(--SmartThemeQuoteColor);
    background-color: var(--SmartThemeBlurTintColor);
}

.current_chat_tools_list_item.active {
    outline: 1px solid var(--SmartThemeQuoteColor);
}

.current_chat_tools_list_meta {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: calc(var(--mainFontSize) * 0.86);
    opacity: 0.9;
}

.current_chat_tools_list_preview {
    font-size: calc(var(--mainFontSize) * 0.92);
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

#chat .mes.chat_tools_match_active {
    outline: none !important;
    box-shadow: none !important;
    background-color: rgba(225, 138, 36, 0.14) !important;
}

#chat .mes.chat_tools_match_active .mes_block {
    border-left: 3px solid var(--SmartThemeQuoteColor) !important;
}

#chat .mes.chat_tools_match_found .mes_block {
    box-shadow: none;
}

#chat .mes.chat_tools_match_found {
    background-color: rgba(225, 138, 36, 0.06);
}

#current_chat_tools_list mark.chat_tools_match_mark {
    background: var(--SmartThemeQuoteColor);
    color: var(--SmartThemeBodyColor);
    border-radius: 3px;
    padding: 0 2px;
}

#chat mark.chat_tools_inline_mark {
    background: rgba(225, 138, 36, 0.45);
    color: inherit;
    border-radius: 2px;
    padding: 0 1px;
}


@media only screen and (min-width: 1024px) and (-webkit-min-device-pixel-ratio: 2) and (pointer: fine) {
    #form_sheld {
        margin-bottom: 4px;
    }
}

#send_form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    width: 100%;
    margin: 0 auto 0 auto;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 0 0 10px 10px;
    background-color: var(--SmartThemeBlurTintColor);
    backdrop-filter: var(--SmartThemeBackdropFilter);
}



#nonQRFormItems {
    padding: 0;
    border: 0;
    position: relative;
    background-position: center;
    display: flex;
    flex-direction: row;
    column-gap: 5px;
    font-size: var(--bottomFormIconSize);
    order: 25;
    width: 100%;
}

#leftSendForm,
#rightSendForm {
    display: flex;
    flex-wrap: wrap;
}

#leftSendForm {
    order: 1;
    padding-left: 2px;

}

#rightSendForm {
    order: 3;
    padding-right: 2px;
}

#rightSendForm>div:not(.mes_stop),
#leftSendForm>div {
    width: var(--bottomFormBlockSize);
    height: var(--bottomFormBlockSize);
    margin: 0;
    border: none;
    cursor: pointer;
    opacity: 0.7;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: opacity var(--animation-duration-2x);
}

#rightSendForm>div:hover,
#leftSendForm>div:hover {
    opacity: 1;
    filter: brightness(1.2);
}

#send_but {
    order: 2;
}

#mes_continue {
    order: 1;
}

#mes_impersonate {
    order: 1;
}

#send_form .mes_stop {
    display: none;
    order: 2;
    padding-right: 2px;
    place-self: center;
    cursor: pointer;
    transition: var(--animation-duration-2x);
    opacity: 0.7;
}


#form_sheld.isExecutingCommandsFromChatInput {

    #send_but,
    #mes_continue {
        visibility: hidden;
        width: 0;
        height: 0;
        opacity: 0;
    }

    #rightSendForm>div:not(.mes_send).stscript_btn {

        &.stscript_pause,
        &.stscript_stop {
            display: flex;
        }
    }

    &.script_paused {
        #rightSendForm>div:not(.mes_send).stscript_btn {
            &.stscript_pause {
                display: none;
            }

            &.stscript_continue {
                display: flex;
            }
        }
    }
}

@supports not selector(&) {
    .stscript_btn {
        display: none;
    }
}

#rightSendForm>div:not(.mes_send) {
    &.stscript_btn {
        padding-right: 2px;
        place-self: center;
        cursor: pointer;
        transition: var(--animation-duration-2x);
        opacity: 1;
        display: none;

        &.stscript_pause>.fa-solid {
            background-color: rgb(146, 190, 252);
        }

        &.stscript_continue>.fa-solid {
            background-color: rgb(146, 190, 252);
        }

        &.stscript_stop>.fa-solid {
            background-color: rgb(215, 136, 114);
        }

        >.fa-solid {
            --toastInfoColor: #2F96B4;
            --progColor: rgba(0, 128, 0, 0.839);
            border-radius: 35%;
            border: 0 solid var(--progColor);
            aspect-ratio: 1 / 1;
            display: flex;
            color: rgb(24 24 24);
            font-size: 0.5em;
            height: var(--bottomFormIconSize);
            justify-content: center;
            align-items: center;
            box-shadow:
                0 0 0 var(--progColor),
                0 0 0 var(--progColor);
        }
    }
}

#options_button {
    width: var(--bottomFormBlockSize);
    height: var(--bottomFormBlockSize);
    font-size: var(--bottomFormIconSize);
    margin: 0;
    border: none;
    position: relative;
    opacity: 0.7;
    cursor: pointer;
    z-index: 2001;
    margin-left: 10px;
    padding: 0;
    transition: var(--animation-duration-2x);
    display: flex;
    align-items: center;
    order: 2;
}

.font-family-reset {
    font-family: var(--mainFontFamily);
    font-size: var(--mainFontSize);
    font-weight: 400;
}

#options,
#extensionsMenu,
.popup .popper-modal {
    display: flex;
    z-index: 29999;
    background-color: var(--SmartThemeBlurTintColor);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);
    backdrop-filter: var(--SmartThemeBackdropFilter);
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
    flex-flow: column;
    border-radius: 10px;
    padding: 2px;
}

#extensionsMenu,
.options-content {
    padding: 2px;
}

.options-content,
.list-group {
    overflow: hidden;
    display: block;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    z-index: 2000;
    font-size: calc(var(--mainFontSize) * 1.1);
}

#extensionsMenu,
#options .options-content {
    max-height: calc(100vh - calc(2 * var(--bottomFormBlockSize) + 10px));
    max-height: calc(100dvh - calc(2 * var(--bottomFormBlockSize) + 10px));
    overflow-y: auto;
}

.options-content i,
.extensionsMenuExtensionButton {
    height: 20px;
    width: 20px;
    font-size: calc(var(--mainFontSize) * 1.1);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
}

.options-content hr {
    margin: 0;
    padding: 0;
    border-top: 1px solid var(--SmartThemeBorderColor);
    background: none;
}

#extensionsMenuButton {
    order: 4;
    padding: 1px;
}

.options-content a,
#extensionsMenu>.extension_container>div,
#extensionsMenu>div:not(.extension_container),
.list-group>div,
.list-group .list-group-item,
#sd_dropdown .list-group span {
    color: var(--SmartThemeBodyColor);
    padding: 5px 5px;
    padding-bottom: 5px;
    text-decoration: none;
    display: flex;
    column-gap: 10px;
    cursor: pointer;
    align-items: baseline;
}

#extensionsMenu>.extension_container>div,
#extensionsMenu>div:not(.extension_container),
.options-content a,
.list-group-item {
    opacity: 0.5;
}

#extensionsMenu>.extension_container>div:hover,
#extensionsMenu>div:not(.extension_container):hover,
.options-content a:hover,
.list-group-item:hover {
    opacity: 1;
}

.options-content a div:first-child {
    min-width: 20px;
}

.options-content span {
    vertical-align: middle;
}

.option-impersonate-row {
    display: flex;
    align-items: center;
    gap: 2px;
}

.option-impersonate-row #option_impersonate {
    flex: 1 1 auto;
    min-width: 0;
}

#option_impersonate_settings {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 5px 6px;
    margin: 0;
    border: 0;
    background: transparent;
    color: var(--SmartThemeBodyColor);
    opacity: 0.5;
    cursor: pointer;
    border-radius: 6px;
}

#option_impersonate_settings:hover,
#option_impersonate_settings:focus-visible {
    opacity: 1;
}

.impersonate_settings_form {
    gap: 8px;
    margin-top: 4px;
}

.impersonate_settings_field {
    gap: 4px;
    width: 100%;
}

.impersonate_settings_actions {
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 4px;
}

.impersonate_settings_popup {
    gap: 10px;
    min-width: min(440px, 85vw);
    text-align: left;
}

.auto_hide {
    content-visibility: auto;
}

.mes {
    display: flex;
    align-items: flex-start;
    padding: 10px 10px 0 10px;
    margin-top: 0;
    width: 100%;
    color: var(--SmartThemeBodyColor);
    position: relative;
}

#chat .mes.selected {

    background-color: rgb(102, 0, 0);
}

#chat .style-pins {
    visibility: hidden;
    position: fixed;
    left: -9999px;
    top: -9999px;
    width: 0;
    height: 0;
    opacity: 0;
    pointer-events: none;
}

.mes q:before,
.mes q:after {
    content: '';

}

.last_mes {
    margin-bottom: 0 !important;

}

.last_mes:has(.mes_text:empty):has(.mes_reasoning_details) .mes_reasoning:not(:empty) {
    margin-bottom: var(--mes-right-spacing);
}



.mes {
    --swipeCounterHeight: 15px;
    --swipeCounterMargin: 5px;
}



.slide {
    animation: slide calc(var(--slide-mes-x-duration, var(--animation-duration, 125ms))) ease-in-out forwards;
    -webkit-animation: slide calc(var(--slide-mes-x-duration, var(--animation-duration, 125ms))) ease-in-out forwards;
    will-change: transform;
}

.swipe_right,
.swipe_left {
    width: 25px;
    height: 25px;
    opacity: 0.3;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    grid-row-start: 2;
    font-size: 20px;
    cursor: pointer;
    align-self: center;
    pointer-events: auto;
}

.swipe_left {
    position: absolute;
    bottom: calc(var(--swipeCounterHeight) + var(--swipeCounterMargin));
    flex-flow: column;
}

.swipeRightBlock {
    position: absolute;
    right: 0;
    bottom: 0;
    pointer-events: none;
}

.swipes-counter {
    opacity: 0.3;
    color: var(--SmartThemeBodyColor);
    font-size: 12px;
    padding: 0 5px;
    font-family: var(--mainFontFamily);
    font-weight: 400;
    align-self: center;
    min-width: 40px;
    display: flex;
    justify-content: center;
    margin-bottom: var(--swipeCounterMargin);
    height: var(--swipeCounterHeight);
    pointer-events: auto;
}

.swipes-counter.swipe-picker-enabled {
    cursor: pointer;
}

.swipes-counter.swipe-picker-enabled:hover,
.swipes-counter.swipe-picker-enabled:focus-visible {
    opacity: 0.7;
}

.swipe_picker_header {
    position: sticky;
    top: 0;
    z-index: 1;
}

.swipe_picker_popup .popup-body,
.swipe_picker_popup .popup-content {
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
}


body.swipeAllMessages .mes:not(.last_mes) .swipes-counter {

    opacity: 0.3;
    display: flex;
}

.swipe_left {
    right: auto;
    left: 20px;
}

.swipe_right {
    right: 5px;
    align-self: center;
    display: flex;
}


.last_swipe :is(.swipes-counter, .swipe_right) {
    opacity: 0.7;


    transition-duration: calc(var(--animation-duration-2x) * 0.7/0.3);
}

.fade :is(.swipes-counter, .swipe_left, .swipe_right){



    transition: opacity calc(var(--animation-duration) * 2) ease-in;


    @supports (transition-behavior: allow-discrete) {
        transition:
            opacity var(--animation-duration-2x) ease-in,
            display var(--animation-duration-2x) ease-in,
            visibility var(--animation-duration-2x) ease-in;
        transition-behavior: allow-discrete;
    }
}


body:not(.swipeAllMessages) .mes:not(.last_mes) :is(.swipe_left, .swipe_right, .swipes-counter),

.mes:not(.swipes_visible) .swipe_left,

.mes:not(.swipes_visible, .last_swipe) :is(.swipe_right),

body.hideAllSwipeButtons :is(.swipe_left, .swipe_right),
.swipes-counter[hidden],
.swipe_right[hidden],
.swipe_left[hidden] {

    opacity: 0 !important;

    visibility: hidden;

    interactivity: inert;
    pointer-events: none;
}

.ui-settings {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
}

#avatars-style .range-block-range,
#chat-display .range-block-range,
#sheld-width .range-block-range {
    display: flex;
    flex-direction: column;
}

.range-block-range-and-counter {
    flex: 1;
    flex-wrap: nowrap;
    display: flex;
}

.change_name {
    display: flex;
    flex-direction: row;
    gap: 5px;
}

.add_avatar {
    border: var(--avatar-base-border-radius) solid var(--SmartThemeBodyColor);
    margin: var(--avatar-base-border-radius);
    cursor: pointer;
    transition: filter var(--animation-duration) ease-in-out;
}

.add_avatar:hover {
    filter: drop-shadow(0px 0px 5px var(--SmartThemeQuoteColor));
}

.avatar {
    width: var(--avatar-base-width);
    height: var(--avatar-base-height);
    border-radius: var(--avatar-base-border-radius-round);
    border-style: none;
    flex: 1;
    transition: var(--animation-duration-2x);
}

.last_mes .mesAvatarWrapper {
    padding-bottom: var(--avatar-base-height);
}

.mes .avatar {
    cursor: pointer;
}

.hotswap {
    margin: 5px;
    justify-content: space-evenly;
}

#HotSwapWrapper {
    justify-content: space-evenly;
}

.avatar.interactable {
    opacity: 0.6;
}

.avatar.interactable:hover {
    opacity: 1;
    background-color: transparent !important;
    cursor: pointer;
}

.avatar.avatar_collage img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    border: 1px solid var(--SmartThemeBorderColor);
}

.avatar img {
    width: var(--avatar-base-width);
    height: var(--avatar-base-height);
    object-fit: cover;
    object-position: center center;
    border-radius: var(--avatar-base-border-radius-round);
    border: 1px solid var(--SmartThemeBorderColor);

    box-shadow: 0 0 5px var(--black50a);
}

.bogus_folder_select .avatar,
.character_select .avatar,
.avatars_inline .avatar {
    flex: unset;
}

.avatars_inline {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
    overflow: hidden;
    max-height: calc(var(--avatar-base-height) + 2 * var(--avatar-base-border-radius));
}

.bogus_folder_select .avatar {
    justify-content: center;
    background-color: var(--SmartThemeBlurTintColor);
    color: var(--SmartThemeBodyColor);
    outline-style: solid;
    outline-width: 1px;
    outline-color: var(--SmartThemeBorderColor);
}

.avatars_inline_small .avatar,
.avatars_inline_small .avatar img {
    width: calc(var(--avatar-base-width) * var(--inline-avatar-small-factor));
    height: calc(var(--avatar-base-height) * var(--inline-avatar-small-factor));
}

.avatars_inline_small {
    height: calc(var(--avatar-base-height) * var(--inline-avatar-small-factor) + 2 * var(--avatar-base-border-radius));
}

.bogus_folder_select:not(.folder_closed) .bogus_folder_avatars_block {
    opacity: 1 !important;
}

.avatars_inline .avatar {
    margin: calc(var(--avatar-base-border-radius));
}

.avatars_inline .avatar:last-of-type {
    margin-right: calc(var(--avatar-base-border-radius));
}

.avatars_multiline {
    max-height: fit-content;
    height: inherit;
}

.mes_block {
    padding-top: 0;
    padding-left: 10px;
    width: 100%;
    overflow-x: hidden;
    overflow-y: clip;
}

.mes_text,
.mes_reasoning {
    font-weight: 500;
    line-height: calc(var(--mainFontSize) + .5rem);
    max-width: 100%;
    overflow-wrap: anywhere;
}

.mes_text {
    padding-left: 0;
    padding-top: 5px;
    padding-bottom: 5px;
    padding-right: var(--mes-right-spacing);
}

.mes_text hr {
    opacity: 0.4;
}

.mes_text.inline_media:not(:has(.edit_textarea)) {
    display: none;
}

br {
    display: block;
    margin: 2px 0;
}

textarea {
    width: 100%;
    resize: vertical;
    display: block;
    background-color: var(--black30a);
    outline: none;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    color: var(--SmartThemeBodyColor);
    font-size: var(--mainFontSize);
    font-family: var(--mainFontFamily);
    padding: 5px 10px;
    max-height: 90vh;
    max-height: 90dvh;
}

textarea.autoSetHeight {
    max-height: 50vh;
    max-height: 50dvh;
    field-sizing: content;
}

input,
select,
button {
    font-family: var(--mainFontFamily), sans-serif;
    font-size: var(--mainFontSize);
    color: var(--SmartThemeBodyColor);
}

#send_textarea {
    min-height: calc(var(--bottomFormBlockSize) + 2px);
    height: calc(var(--bottomFormBlockSize) + 2px);
    max-height: 50vh;
    max-height: 50dvh;
    word-wrap: break-word;
    resize: vertical;
    display: block;
    background-color: rgba(255, 0, 0, 0);
    border: 0;
    box-shadow: none;
    padding: 6px;
    font-family: var(--mainFontFamily);
    margin: 0;
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
    flex: 1;
    order: 3;
    field-sizing: content;

    --progColor: rgb(146, 190, 252);
    --progFlashColor: rgb(215, 136, 114);
    --progSuccessColor: rgb(81, 163, 81);
    --progErrorColor: rgb(189, 54, 47);
    --progAbortedColor: rgb(215, 136, 114);
    --progWidth: 3px;
    --progWidthClip: calc(var(--progWidth) + 2px);
    --prog: 0%;
    --progDone: 0;
    border-top: var(--progWidth) solid var(--progColor);
    clip-path: polygon(0% calc(var(--progDone) * var(--progWidthClip)),
            var(--prog) calc(var(--progDone) * var(--progWidthClip)),
            var(--prog) var(--progWidthClip),
            100% var(--progWidthClip),
            100% 100%,
            0% 100%);
    transition: clip-path var(--animation-duration-2x);
}

#send_textarea:placeholder-shown {
    overflow: hidden;
}

#send_textarea:focus-visible {

    outline: none;
}

#send_form:has(#send_textarea:focus-visible) {
    border-color: var(--interactable-outline-color-faint);
    outline: 1px solid var(--interactable-outline-color-faint);
}

#form_sheld.isExecutingCommandsFromChatInput.script_paused #send_textarea {
    animation-name: script_progress_pulse;
    animation-duration: 1500ms;
    animation-timing-function: ease-in-out;
    animation-delay: 0s;
    animation-iteration-count: infinite;
}

#form_sheld.script_success #send_textarea {
    border-top-color: var(--progSuccessColor);
}

#form_sheld.script_error #send_textarea {
    border-top-color: var(--progErrorColor);
}

#form_sheld.script_aborted #send_textarea {
    border-top-color: var(--progAbortedColor);
}

.autoComplete-wrap {
    --targetOffset: 0;
    --direction: column;
    --leftOffset: 1vw;
    --rightOffset: 1vw;
    display: flex;
    flex-direction: var(--direction);
    position: absolute;
    left: var(--leftOffset);
    right: var(--rightOffset);
    z-index: 10000;
    pointer-events: none;

    .autoComplete {
        pointer-events: all;
    }


    &.isFloating {
        --direction: row;
        left: 0;
        right: 0;

        &:before {
            content: "";
            flex: 0 1 calc(var(--targetOffset) * 1px);
            display: block;
            pointer-events: none;
        }

        .autoComplete {
            flex: 0 0 auto;
            width: 50vw;
        }


        &[data-macros-autocomplete-style="small"] .autoComplete {
            width: 33vw;
            max-width: 700px;
            min-width: 250px;
        }

        &:after {
            content: "";
            flex: 1 1 0;
            display: block;
            pointer-events: none;
        }
    }
}

.autoComplete-detailsWrap {
    --targetOffset: 0;
    --rightOffset: 1vw;
    --bottomOffset: 0;
    --leftOffset: 74vw;
    display: flex;
    flex-direction: column;
    position: absolute;
    top: 5vh;
    right: var(--rightOffset);
    bottom: var(--bottomOffset);
    left: var(--leftOffset);
    z-index: 10000;
    pointer-events: none;

    &:before {
        content: "";
        flex: 0 1 calc(var(--targetOffset) * 1px - 5vh);
        display: block;
    }

    .autoComplete-details {
        flex: 0 0 auto;
        max-height: 80vh;
        pointer-events: all;
    }

    &:after {
        content: "";
        flex: 1 1 0;
        display: block;
    }

    &.isFloating {
        flex-direction: row;
        left: 0;
        right: 0;

        .autoComplete-details {
            max-height: unset;
            width: 25vw;
        }


        &[data-macros-autocomplete-style="small"] .autoComplete-details {
            width: 33vw;
            max-width: 700px;
            min-width: 250px;
        }

        &[data-macros-autocomplete-style="small"] {
            &.left {
                &:before {
                    flex: 0 1 calc(var(--targetOffset) * 1px - 33vw);
                }

                &:after {
                    flex: 1 0 auto;
                    max-width: 33vw;
                }
            }

            &.right {
                &:before {
                    flex: 0 0 calc(var(--targetOffset) * 1px + 33vw);
                }
            }

            &.full {
                .autoComplete-details {
                    max-width: 33vw;
                }
            }
        }

        &.left {
            &:before {
                flex: 0 1 calc(var(--targetOffset) * 1px - 25vw);
            }

            &:after {
                flex: 1 0 auto;
                max-width: 50vw;
            }
        }

        &.right {
            &:before {
                flex: 0 0 calc(var(--targetOffset) * 1px + 50vw);
            }
        }

        &.full {
            &:before {
                content: "";
                flex: 0 1 calc(var(--targetOffset) * 1px);
                display: block;
            }

            .autoComplete-details {
                flex: 0 0 auto;
                max-width: 50vw;
                width: unset;
            }

            &:after {
                content: "";
                flex: 1 1 0;
                display: block;
            }
        }
    }
}


body[data-stscript-style="dark"] {
    --ac-style-color-border: rgba(69 69 69 / 1);
    --ac-style-color-background: rgba(32 32 32 / 1);
    --ac-style-color-text: rgba(204 204 204 / 1);
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);
    --ac-style-color-matchedText: rgba(108 171 251 / 1);
    --ac-style-color-selectedBackground: rgba(32 57 92 / 1);
    --ac-style-color-selectedText: rgba(255 255 255 / 1);
    --ac-style-color-notSelectableBackground: rgb(65, 78, 95);
    --ac-style-color-notSelectableText: rgba(255 255 255 / 1);
    --ac-style-color-hoveredBackground: rgba(43 45 46 / 1);
    --ac-style-color-hoveredText: rgba(204 204 204 / 1);
    --ac-style-color-argName: rgba(171 209 239 / 1);
    --ac-style-color-type: rgba(131 199 177 / 1);
    --ac-style-color-cmd: rgba(219 219 173 / 1);
    --ac-style-color-symbol: rgba(115 156 211 / 1);
    --ac-style-color-string: rgba(190 146 122 / 1);
    --ac-style-color-number: rgba(188 205 170 / 1);
    --ac-style-color-variable: rgba(131 193 252 / 1);
    --ac-style-color-variableLanguage: rgba(98 160 251 / 1);
    --ac-style-color-punctuation: rgba(242 214 48 / 1);
    --ac-style-color-punctuationL1: rgba(195 118 210 / 1);
    --ac-style-color-punctuationL2: rgba(98 160 251 / 1);
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);
    --ac-style-color-comment: rgba(122 151 90 / 1);
    --ac-style-color-keyword: rgba(182 137 190 / 1);
}

body[data-stscript-style="light"] {
    --ac-style-color-border: rgba(200 200 200 / 1);
    --ac-style-color-background: rgba(248 248 248 / 1);
    --ac-style-color-text: rgba(59 59 59 / 1);
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);
    --ac-style-color-matchedText: rgba(61 104 188 / 1);
    --ac-style-color-selectedBackground: rgba(232 232 232 / 1);
    --ac-style-color-selectedText: rgba(0 0 0 / 1);
    --ac-style-color-notSelectableBackground: rgba(232 232 232 / 1);
    --ac-style-color-notSelectableText: rgb(83, 83, 83);
    --ac-style-color-hoveredBackground: rgba(242 242 242 / 1);
    --ac-style-color-hoveredText: rgba(59 59 59 / 1);
    --ac-style-color-argName: rgba(16 24 125 / 1);
    --ac-style-color-type: rgba(80 127 152 / 1);
    --ac-style-color-cmd: rgba(113 94 43 / 1);
    --ac-style-color-symbol: rgba(36 37 249 / 1);
    --ac-style-color-string: rgba(139 31 24 / 1);
    --ac-style-color-number: rgba(76 132 91 / 1);
    --ac-style-color-variable: rgba(16 24 125 / 1);
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);
    --ac-style-color-comment: rgba(70 126 26 / 1);
    --ac-style-color-keyword: rgba(182 137 190 / 1);
}

body[data-stscript-style="theme"] {
    --ac-style-color-border: var(--SmartThemeBorderColor);
    --ac-style-color-background: var(--SmartThemeBlurTintColor);
    --ac-style-color-text: var(--SmartThemeEmColor);
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);
    --ac-style-color-matchedText: var(--SmartThemeQuoteColor);
    --ac-style-color-selectedBackground: color-mix(in srgb, rgb(128 128 128) 75%, var(--SmartThemeChatTintColor));
    --ac-style-color-selectedText: var(--SmartThemeBodyColor);
    --ac-style-color-notSelectableBackground: color-mix(in srgb, rgb(128 128 128) 50%, var(--SmartThemeChatTintColor));
    --ac-style-color-notSelectableText: var(--SmartThemeBodyColor);
    --ac-style-color-hoveredBackground: color-mix(in srgb, rgb(128 128 128) 30%, var(--SmartThemeChatTintColor));
    --ac-style-color-hoveredText: var(--SmartThemeEmColor);
    --ac-style-color-argName: rgba(171 209 239 / 1);
    --ac-style-color-type: rgba(131 199 177 / 1);
    --ac-style-color-cmd: rgba(219 219 173 / 1);
    --ac-style-color-symbol: rgba(115 156 211 / 1);
    --ac-style-color-string: rgba(190 146 122 / 1);
    --ac-style-color-variable: rgba(131 193 252 / 1);
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);
    --ac-style-color-comment: rgba(122 151 90 / 1);
    --ac-style-color-keyword: rgba(182 137 190 / 1);
}

body {
    --ac-font-scale: 0.8;
}

.autoComplete,
.autoComplete-details {
    --ac-color-border: var(--ac-style-color-border, rgba(69 69 69 / 1));
    --ac-color-background: var(--ac-style-color-background, rgba(32 32 32 / 1));
    --ac-color-text: var(--ac-style-color-text, rgba(204 204 204 / 1));
    --ac-color-matchedBackground: var(--ac-style-color-matchedBackground, rgba(0 0 0 / 0));
    --ac-color-matchedText: var(--ac-style-color-matchedText, rgba(108 171 251 / 1));
    --ac-color-selectedBackground: var(--ac-style-color-selectedBackground, rgba(32 57 92 / 1));
    --ac-color-selectedText: var(--ac-style-color-selectedText, rgba(255 255 255 / 1));
    --ac-color-notSelectableBackground: var(--ac-style-color-notSelectableBackground, rgb(60, 73, 92));
    --ac-color-notSelectableText: var(--ac-style-color-notSelectableText, rgba(255 255 255 / 1));
    --ac-color-hoveredBackground: var(--ac-style-color-hoveredBackground, rgba(43 45 46 / 1));
    --ac-color-hoveredText: var(--ac-style-color-hoveredText, rgba(204 204 204 / 1));
    --ac-color-argName: var(--ac-style-color-argName, rgba(171 209 239 / 1));
    --ac-color-type: var(--ac-style-color-type, rgba(131 199 177 / 1));
    --ac-color-cmd: var(--ac-style-color-cmd, rgba(219 219 173 / 1));
    --ac-color-symbol: var(--ac-style-color-symbol, rgba(115 156 211 / 1));
    --ac-color-string: var(--ac-style-color-string, rgba(190 146 122 / 1));
    --ac-color-number: var(--ac-style-color-number, rgba(188 205 170 / 1));
    --ac-color-variable: var(--ac-style-color-variable, rgba(131 193 252 / 1));
    --ac-color-variableLanguage: var(--ac-style-color-variableLanguage, rgba(98 160 251 / 1));
    --ac-color-punctuation: var(--ac-style-color-punctuation, rgba(242 214 48 / 1));
    --ac-color-punctuationL1: var(--ac-style-color-punctuationL1, rgba(195 118 210 / 1));
    --ac-color-punctuationL2: var(--ac-style-color-punctuationL2, rgba(98 160 251 / 1));
    --ac-color-currentParenthesis: var(--ac-style-color-currentParenthesis, rgba(195 118 210 / 1));
    --ac-color-comment: var(--ac-style-color-comment, rgba(122 151 90 / 1));
    --ac-color-keyword: var(--ac-style-color-keyword, rgba(182 137 190 / 1));

    font-size: calc(var(--ac-font-scale) * 1em);

    --bottom: 50vh;
    background: var(--ac-color-background);
    backdrop-filter: var(--SmartThemeBackdropFilter);
    border: 1px solid var(--ac-color-border);
    border-radius: 3px;
    color: var(--ac-color-text);
    max-height: calc(95vh - var(--bottom));
    list-style: none;
    margin: 0px;
    overflow: auto;
    padding: 0px;
    padding-bottom: 1px;
    line-height: 1.2;
    text-align: left;
    z-index: 10000;

    * {
        text-shadow: none;
    }
}

body[data-stscript-style] .autoComplete [data-option-type] {
    &[data-option-type="enum"] .type {
        color: var(--ac-color-string);
    }

    &[data-option-type="command"] .type {
        color: var(--ac-color-cmd);
    }

    &[data-option-type="namedArgument"] .type {
        color: var(--ac-color-argName);
    }

    &[data-option-type="variable"] .type {
        color: var(--ac-color-punctuationL1);
    }

    &[data-option-type="qr"] .type {
        color: var(--ac-color-variable);
    }

    &[data-option-type="macro"] .type {
        color: var(--ac-color-variableLanguage);
    }

    &[data-option-type="number"] .type {
        color: var(--ac-color-number);
    }

    &[data-option-type="name"] .type {
        color: var(--ac-color-type);
    }
}

body[data-stscript-style] .hljs.language-stscript {
    * {
        text-shadow: none !important;
    }

    text-shadow: none !important;

    background-color: var(--ac-style-color-background);
    color: var(--ac-style-color-text);

    .hljs-title.function_ {
        color: var(--ac-style-color-cmd);
    }

    .hljs-title.function_.invoke__ {
        color: var(--ac-style-color-cmd);
    }

    .hljs-string {
        color: var(--ac-style-color-string);
    }

    .hljs-number {
        color: var(--ac-style-color-number);
    }

    .hljs-variable {
        color: var(--ac-style-color-variable);
    }

    .hljs-variable.language_ {
        color: var(--ac-style-color-variableLanguage);
    }

    .hljs-property {
        color: var(--ac-style-color-argName);
    }

    .hljs-punctuation {
        color: var(--ac-style-color-punctuation);
    }

    .hljs-comment {
        color: var(--ac-style-color-comment);
    }

    .hljs-abort {
        color: var(--ac-style-color-abort, #e38e23);
        font-weight: bold;
    }

    .hljs-keyword {
        color: var(--ac-style-color-keyword);
        font-weight: bold;
    }

    .hljs-pipe {
        color: var(--ac-style-color-punctuation);
    }

    .hljs-pipebreak {
        color: var(--ac-style-color-type);
    }

    .hljs-closure {
        >.hljs-punctuation {
            color: var(--ac-style-color-punctuation);
        }

        .hljs-closure {
            >.hljs-punctuation {
                color: var(--ac-style-color-punctuationL1);
            }

            .hljs-closure {
                >.hljs-punctuation {
                    color: var(--ac-style-color-punctuationL2);
                }

                .hljs-closure {
                    >.hljs-punctuation {
                        color: var(--ac-style-color-punctuation);
                    }

                    .hljs-closure {
                        >.hljs-punctuation {
                            color: var(--ac-style-color-punctuationL1);
                        }

                        .hljs-closure {
                            >.hljs-punctuation {
                                color: var(--ac-style-color-punctuationL2);
                            }
                        }
                    }
                }
            }
        }
    }
}

.autoComplete {
    padding-bottom: 1px;
    display: grid;
    grid-template-columns: 0fr auto minmax(50%, 1fr);
    align-items: center;
    max-height: calc(95vh - var(--bottom));
    container-type: inline-size;

    >.item {
        cursor: pointer;
        padding: 3px;
        text-shadow: none;
        display: flex;
        gap: 0.5em;
        display: contents;

        >.stopgap {
            opacity: 0.75;
            display: none;
        }

        @container (max-width: 80em) {
            .specs {
                grid-column: 2 / 4;
            }

            >.help {
                grid-column: 2 / 4;
                padding-left: 1em;
                opacity: 0.75;
                height: auto;
            }

            >.stopgap {
                display: inline-block;
            }
        }

        &.blank {
            display: block;
            grid-column: 1 / 4;
        }

        &:hover>* {
            background-color: var(--ac-color-hoveredBackground);
            color: var(--ac-color-hoveredText);
        }

        &.selected>* {
            background-color: var(--ac-color-selectedBackground);
            color: var(--ac-color-selectedText);
        }

        &.selected.not-selectable>* {
            background-color: var(--ac-color-notSelectableBackground);
            color: var(--ac-color-notSelectableText);
        }

        >* {
            height: 100%;
        }

        >*+* {
            padding-left: 0.5em;
        }

        >.type {
            flex: 0 0 auto;
            display: inline-flex;
            justify-content: center;
            width: 2.25em;
            font-size: 0.8em;
            text-align: center;

            white-space: nowrap;
            font-family: var(--monoFontFamily);
            line-height: calc(1.2em / 0.8);

        }

        >.specs {
            align-items: flex-start;

            >.name {
                >.matched {
                    background-color: var(--ac-color-matchedBackground);
                    color: var(--ac-color-matchedText);
                    font-weight: bold;
                }
            }

            >.body {
                flex-wrap: wrap;
                column-gap: 0.5em;

                >.arguments {
                    display: contents;
                    height: 100%;
                }
            }
        }

        >.help {
            height: 100%;

            >.helpContent {
                text-overflow: ellipsis;
                overflow: hidden;
                font-size: 0.9em;
                white-space: nowrap;
                line-height: 1.2;
                max-height: 1.2em;
                display: block;

                >* {
                    display: contents;
                }
            }
        }
    }
}

.autoComplete-details {
    display: flex;
    flex-direction: column;
    gap: 0.5em;

    >.specs {
        cursor: default;
        flex-direction: column;
        padding: 0.25em 0.25em 0.5em 0.25em;
        border-bottom: 1px solid var(--ac-color-border);

        >.head {
            display: flex;
            gap: 0.5em;
        }

        >.head>.name,
        >.name {
            flex: 1 1 auto;
            font-weight: bold;
            color: var(--ac-color-text);
            cursor: help;

            &:hover {
                text-decoration: 1px dotted underline;
            }
        }

        >.head>.rawQuotes {
            padding: 0 0.5em;
            cursor: help;

            &:hover {
                text-decoration: 1px dotted underline;
            }
        }

        >.head>.source {
            padding: 0 0.5em;
            cursor: help;
            display: flex;
            align-items: center;
            gap: 0.5em;

            &.isThirdParty.isExtension {
                color: #F89406;
            }

            &.isCore {
                color: transparent;

                &.isExtension {
                    color: #51A351;
                }

                &:after {
                    content: '';
                    order: -1;
                    height: 14px;
                    aspect-ratio: 1 / 1;
                    background-image: var(--luker-logo-url, );
                    background-size: contain;
                    background-repeat: no-repeat;
                }
            }

            &:hover {
                text-decoration: 1px dotted underline;
            }
        }

        >.body {
            flex-direction: column;
            gap: 0.5em;

            >.arguments {
                margin: 0;
                padding-left: 1.25em;

                >.argumentItem::marker {
                    color: color-mix(in srgb, var(--ac-color-text), var(--ac-style-color-background));
                }

                .argumentSpec {
                    display: flex;
                    gap: 0.5em;

                    .argument-default {
                        &:before {
                            content: " = ";
                            color: var(--ac-color-text);
                        }

                        color: var(--ac-color-string);
                    }
                }

                .argument {
                    cursor: help;

                    &:hover:not(:has(.argument-name:hover, .argument-types:hover, .argument-enums:hover)) {
                        text-decoration: 1px dotted underline;
                    }
                }

                .argument-name,
                .argument-types,
                .argument-enums,
                .argument-default {
                    cursor: help;

                    &:hover {
                        text-decoration: 1px dotted underline;
                    }
                }

                .argument.optional+.argument-description:before,
                .argumentSpec:has(.argument.optional)+.argument-description:before {
                    content: "(optional) ";
                    color: var(--ac-color-text);
                    opacity: 0.5;
                }

                .argument-description {
                    margin-left: 0.5em;
                    font-family: var(--mainFontFamily);
                    font-size: 0.9em;
                }
            }

            .returns {
                cursor: help;

                &:hover {
                    text-decoration: 1px dotted underline;
                }
            }
        }
    }

    >.help {
        padding: 0 0.5em 0.5em 0.5em;

        div {
            margin-block-end: 1em;
        }

        ul {
            margin: 0;
            padding-left: 1.5em;
        }

        pre {
            margin: 0;

            >code {
                display: block;
                padding: 1px;
                tab-size: 4;
            }
        }
    }

    >.aliases {
        padding: 0 0.5em 0.5em 0.5em;

        &:before {
            content: '(alias: ';
        }

        >.alias {
            font-family: var(--monoFontFamily);

            &+.alias:before {
                content: ', ';
            }
        }

        &:after {
            content: ')';
        }
    }
}

.autoComplete>.item,
.autoComplete-details {
    >.specs {
        display: flex;
        gap: 0.5em;

        >.name {
            font-family: var(--monoFontFamily);
            white-space: nowrap;

        }

        >.body {
            display: flex;

            >.arguments {
                font-family: var(--monoFontFamily);

                .argument {
                    white-space: nowrap;

                    &.namedArgument {
                        &:before {
                            content: "[";
                            color: var(--ac-color-text);
                        }

                        &:after {
                            content: "]";
                            color: var(--ac-color-text);
                        }

                        &.optional:after {
                            content: "]?";
                            color: var(--ac-color-text);
                        }

                        >.argument-name {
                            color: var(--ac-color-argName);
                        }
                    }

                    &.unnamedArgument {
                        &:before {
                            content: "(";
                            color: var(--ac-color-text);
                        }

                        &.multiple:before {
                            content: "...(";
                            color: var(--ac-color-text);
                        }

                        &:after {
                            content: ")";
                            color: var(--ac-color-text);
                        }

                        &.optional:after {
                            content: ")?";
                            color: var(--ac-color-text);
                        }
                    }

                    >.argument-name+.argument-types:before {
                        content: "=";
                        color: var(--ac-color-text);
                    }

                    >.argument-types {
                        color: var(--ac-color-type);
                        word-break: break-all;
                        white-space: break-spaces;

                        >.argument-type+.argument-type:before {
                            content: "|";
                            color: var(--ac-color-text);
                        }

                        ;
                    }

                    >.argument-types+.argument-enums,
                    >.argument-name+.argument-enums {
                        &:before {
                            content: "=";
                            color: var(--ac-color-text);
                        }
                    }

                    >.argument-enums {
                        color: var(--ac-color-string);
                        word-break: break-all;
                        white-space: break-spaces;

                        >.argument-enum+.argument-enum:before {
                            content: "|";
                            color: var(--ac-color-text);
                        }

                        ;
                    }
                }
            }

            >.returns {
                font-family: var(--monoFontFamily);
                color: var(--ac-color-text);

                &:before {
                    content: "=> ";
                    color: var(--ac-color-symbol);
                }
            }
        }
    }
}

@media screen and (max-width: 1000px) {
    .autoComplete-wrap {
        left: 1vw;
        right: 1vw;
    }

    .autoComplete-detailsWrap:not(.full) {
        left: 50vw;
    }
}

.slashCommandBrowser {
    >.search {
        display: flex;
        gap: 1em;
        align-items: baseline;
        white-space: nowrap;

        >.searchLabel {
            flex: 1 1 auto;
            display: flex;
            gap: 0.5em;
            align-items: baseline;

            >.searchInput {
                flex: 1 1 auto;
            }
        }

        >.searchOptions {
            display: flex;
            gap: 1em;
            align-items: baseline;
        }
    }

    >.commandContainer {
        display: flex;
        align-items: flex-start;
        container-type: inline-size;

        >.autoComplete {
            flex: 1 1 auto;
            max-height: unset;

            >.isFiltered {
                display: none;
            }

            .specs {
                grid-column: 2 / 4;
            }

            .help {
                grid-column: 2 / 4;
                padding-left: 1em;
                opacity: 0.75;
            }
        }

        >.autoComplete-detailsWrap {
            flex: 0 0 auto;
            align-self: stretch;
            width: 30%;
            position: static;

            &:before {
                flex: 0 1 calc(var(--targetOffset) * 1px);
            }

            >.autoComplete-details {
                max-height: 50vh;
            }
        }

        @container (max-width: 1000px) {
            >.autoComplete-detailsWrap {
                width: 50%;
                max-width: unset;
                position: absolute;
                left: unset;
                right: 0;
                top: 0;
            }
        }
    }
}

.editor_maximize {
    padding: 2px;
}

#character_popup .editor_maximize {
    cursor: pointer;
    margin: 3px;
    opacity: 0.75;
    filter: grayscale(1);
    -webkit-transition: all var(--animation-duration-2x) ease-in-out;
    transition: all var(--animation-duration-2x) ease-in-out;
}

#character_popup .editor_maximize:hover {
    opacity: 1;
}

.text_pole::placeholder {
    color: var(--SmartThemeEmColor) !important;
    opacity: 0.7;
}

textarea::placeholder {
    color: var(--SmartThemeEmColor) !important;
    opacity: 0.7;
}

#send_textarea::placeholder {
    color: var(--SmartThemeEmColor) !important;
    text-align: center;
    white-space: nowrap;
}

#creator_notes_spoiler {
    border: 0;
    font-size: calc(var(--mainFontSize)*.8);
    padding: 5px 0;
}

#creator_notes_spoiler p:last-child {
    margin-bottom: 0;
}

@media screen and (max-width: 1000px) {
    #form_create textarea {
        flex-grow: 1;
        min-height: 20dvh;
    }
}

@media screen and (min-width: 1001px) {
    #description_textarea {
        height: 29vh;
        height: 29dvh;
    }

    #firstmessage_textarea {
        resize: none;
        flex: 1;
    }
}

#character_name_pole {
    margin-bottom: 0;
}

#character_cross {
    position: absolute;
    right: 5px;
    top: 5px;

    cursor: pointer;
    opacity: 0.6;
    font-size: 24px;
}



.text_pole {
    background-color: var(--black30a);
    color: var(--SmartThemeBodyColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    font-family: var(--mainFontFamily);
    padding: 3px 5px;
    width: 100%;
    margin: 5px 0;
    height: fit-content;
}


.masked-secret {
    -webkit-text-security: disc;
}

select.text_pole {
    padding-right: 20px;
}


.chat_injections_list:empty {
    width: 100%;
    height: 100%;
}

.chat_injections_list:empty::before {
    display: flex;
    align-items: center;
    justify-content: center;
    content: "No injections";
    font-weight: bolder;
    width: 100%;
    height: 100%;
    opacity: 0.8;
    min-height: 3rem;
}

.template_parameters_list code {
    cursor: pointer;
}

h3 {
    margin: 10px 0;
}

#top-bar h3 {
    margin: 0;
    padding: 10px 0;
}

#top-bar h4 {
    margin: 0;
    padding: 5px 0;
}

input[type="file"] {
    display: none;
}

#right-nav-panel-tabs {
    display: flex;
    align-items: center;
    gap: 5px;
    overflow: hidden;
    width: 100%;
}

#rm_PinAndTabs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    padding-right: 5px;
}

#chartokenwarning.menu_button {
    font-size: unset;
    height: fit-content;
    aspect-ratio: unset;
}





.right_menu_button {
    display: block;
    cursor: pointer;
    text-align: center;
    margin-top: 0;
    padding: 1px;
    filter: brightness(75%);
    -webkit-transition: all var(--animation-duration-3x) ease-in-out;
    transition: all var(--animation-duration-3x) ease-in-out;
}

.right_menu_button.active,
.right_menu_button:hover {
    filter: brightness(150%);
}

#rm_button_characters,
#rm_button_panel_pin_div,
#lm_button_panel_pin_div,
#WI_button_panel_pin_div {
    font-size: 24px;
    display: inline;
    padding: 1px;
}

#rm_button_panel_pin_div,
#lm_button_panel_pin_div,
#WI_button_panel_pin_div {
    opacity: 0.5;
    transition: var(--animation-duration-2x);
}

#rm_button_panel_pin_div:hover,
#rm_button_panel_pin_div:has(:focus-visible),
#lm_button_panel_pin_div:hover,
#lm_button_panel_pin_div:has(:focus-visible),
#WI_button_panel_pin_div:hover,
#WI_button_panel_pin_div:has(:focus-visible) {
    opacity: 1;
}

#lm_button_panel_pin_div {
    text-align: start;
}

#rm_button_panel_pin,
#lm_button_panel_pin,
#WI_panel_pin {
    display: none;
}

#rm_button_panel_pin:checked+label,
#lm_button_panel_pin:checked+label,
#WI_panel_pin:checked+label {
    display: inline;
}

#rm_button_panel_pin:checked+label .checked,
#lm_button_panel_pin:checked+label .checked,
#WI_panel_pin:checked+label .checked {
    display: inline;
}

#rm_button_panel_pin:checked+label .unchecked,
#lm_button_panel_pin:checked+label .unchecked,
#WI_panel_pin:checked+label .unchecked {
    display: none;
}

#rm_button_panel_pin:not(:checked)+label .checked,
#lm_button_panel_pin:not(:checked)+label .checked,
#WI_panel_pin:not(:checked)+label .checked {
    display: none;
}

#rm_button_panel_pin:not(:checked)+label .unchecked,
#lm_button_panel_pin:not(:checked)+label .unchecked,
#WI_panel_pin:not(:checked)+label .unchecked {
    display: inline;
}

#rm_button_selected_ch {
    flex: 1;
    overflow: hidden;
    opacity: 0.5;
    padding: 1px;
}

#rm_button_selected_ch:hover {
    opacity: 1;
}

#rm_button_selected_ch h2 {
    cursor: pointer;
    text-overflow: ellipsis;
    overflow: hidden;
    text-align: left;
    white-space: nowrap;
    margin: 0;
    font-size: calc(var(--mainFontSize) * 1.25);
}

#rm_button_selected_ch h2:empty {
    display: none;
}

.selected-right-tab {
    filter: brightness(150%);
}

#rm_print_characters_pagination {
    display: flex;
    flex-direction: row;
    gap: 5px;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    padding: 1px;
}

#rm_print_characters_pagination .menu_button {
    margin: 0;
    padding: 4px 5px;
}

.bulk_select_checkbox {
    align-self: center;
}

#rm_print_characters_block .text_block {
    width: 100%;
    opacity: 0.5;
    margin: 0 auto 1px auto;
    padding: 5px;
}

#rm_print_characters_block .empty_block {
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex-wrap: wrap;
    text-align: center;
    justify-content: center;
    align-items: center;
}

.hidden_block {
    cursor: default;
}

#rm_print_characters_block .hidden_block p {
    display: inline;
}

#rm_print_characters_block {
    overflow-y: auto;
    flex-grow: 1;
    display: flex;
    height: 100%;
    padding: 1px;
}

#rm_print_characters_block .entity_block.useless {
    opacity: 0.25;
}

#rm_ch_create_block {
    display: none;
    overflow-y: auto;
    height: 100%;
}

#rm_extensions_block {
    overflow-y: auto;
}

#rm_button_bar {
    display: flex;
    gap: 5px;
    align-items: center;
    flex-wrap: wrap;
}

#rm_button_bar .menu_button {
    width: calc(var(--mainFontSize) * 1.7);
    aspect-ratio: 1;
    margin: 0;
}

#rm_buttons_container {
    display: contents;
}

#floatingPrompt,
#cfgConfig {
    overflow-y: auto;
    max-width: 90dvw;
    max-height: 90dvh;
    min-width: 100px;
    min-height: 100px;
    border-radius: 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    position: fixed;
    padding: 10px;
    padding-top: 25px;
    display: none;
    flex-direction: column;
    box-shadow: 0 0 10px var(--black70a);
    z-index: 4000;
    left: 0;
    top: 0;
    margin: 0;
    right: unset;
    width: calc(((100dvw - var(--sheldWidth)) / 2) - 1px);
    height: unset;

}

#movingDivs>div {
    z-index: 4000;
}

#left-nav-panel {
    z-index: 3000;
}

.floating_prompt_radio_group,
.radio_group {
    display: flex;
    flex-direction: column;
    margin-top: 5px;
}

#extension_floating_counter {
    font-weight: 600;
    color: var(--SmartThemeQuoteColor);
}

.extension_token_counter {
    font-size: calc(var(--mainFontSize) * 0.875);
    width: 100%;
    text-align: right;
    margin-bottom: 5px;
}

.floating_prompt_settings textarea {
    font-size: calc(var(--mainFontSize) * 0.9);
    line-height: 1.2;
}

.floating_panel_close,
.floating_panel_maximize {
    height: 15px;
    aspect-ratio: 1 / 1;
    font-size: 20px;
    opacity: 0.5;
    transition: all var(--animation-duration-2x);
}

.floating_panel_maximize:hover,
.floating_panel_close:hover {
    cursor: pointer;
    opacity: 1;
}

.dragClose {
    height: 15px;
    aspect-ratio: 1 / 1;
    font-size: calc(var(--mainFontSize)*1.3);
    opacity: 0.5;
    transition: all var(--animation-duration-2x);
    filter: drop-shadow(0px 0px 2px black);
    text-shadow: none;
}

.dragClose:hover {
    cursor: pointer;
    opacity: 1;
}

#floatingPrompt .drag-grabber {
    position: unset;
}




select {
    -moz-appearance: none;
    -webkit-appearance: none;
    appearance: none;
    padding: 3px 5px;
    background-color: var(--black30a);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    margin-bottom: 5px;
    height: min-content;
    background-image: ;
    background-repeat: no-repeat;
    background-position: right 6px center;
    background-size: 8px 5px;
}

select option {

    background-color: var(--white50a);
    color: var(--black70a);
}

select option:not(:checked) {

    background-color: var(--black70a);
    color: var(--white70a);
}

select option[disabled]:not(:checked) {
    color: var(--white30a);
}




#rm_api_block {
    overflow-y: auto;
}

#rm_api_block h4 {
    margin-top: 0.75em;
    margin-bottom: 0.35em;
    font-size: calc(var(--mainFontSize) * 1.05);
}

#rm_api_block form {
    padding: 4px 0;
}

#rm_api_block .flex-container.flexFlowColumn {
    gap: 4px;
}

.API-logo {
    margin: 0 auto;
    width: min-content;
    opacity: 0.5;
}

.oobabooga_logo {
    margin: 5px auto;
    text-align: center;
}

.menu_button[disabled],
.menu_button.disabled {
    filter: brightness(75%) grayscale(1);
    opacity: 0.5;
    cursor: inherit;
    pointer-events: none;
}

.menu_button.toggleable {
    padding-left: 20px;
}

.menu_button.toggleable.toggled {
    border-color: var(--active);
}

.menu_button.toggleable:not(.toggled) {
    filter: brightness(80%);
}

.menu_button.toggleable::before {
    font-family: "StarPort Symbols";
    margin-left: 10px;
    position: absolute;
    left: 0;
}

.menu_button.toggleable.toggled::before {
    content: "\\f00c";
    color: var(--active);
}

.menu_button.toggleable:not(.toggled)::before {
    content: "\\f00d";
    color: var(--fullred);
}

.fav_on {
    color: var(--golden) !important;
}

.world_set,
.toggleEnabled {
    color: var(--active) !important;
}

.menu_button.togglable:not(.toggleEnabled) {
    color: var(--fullred);
}

.displayBlock {
    display: block !important;
}

.displayNone {
    display: none !important;
}

.luker-char-bound-preset-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: 5px;
    padding: 0 8px;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 8px;
    color: var(--SmartThemeQuoteColor);
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 12%, transparent);
    white-space: nowrap;
    font-size: calc(var(--mainFontSize) * 0.85);
}

#api_url_text {
    display: block;
}


#custom_model_id {
    font-size: calc(var(--mainFontSize) * 0.95);
}

.menu_button.api_button:hover {
    background-color: var(--active);
}

.api-load-icon {
    font-size: 24px;
    display: none;
}

#rm_characters_block {
    display: flex;
    overflow-y: hidden;
    flex-direction: column;
    height: 100%;
}

#rm_characters_block .right_menu_button {
    padding-right: 15px;
}

#rm_characters_topbar {
    display: flex;
    flex-direction: column;
}

#rm_characters_topbar_buttons {
    margin-top: 0;
    margin-bottom: 10px;
    display: flex;
    flex-direction: row;
    align-items: baseline;
}

#rm_characters_topbar_expander {
    flex-grow: 1;
}

#charListFixedTop {
    padding: 5px;
}

#form_character_search_form {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    column-gap: 5px;
}

#GroupFavDelOkBack .menu_button {
    margin: 0;
    height: fit-content;
    padding: 5px;
    border-radius: 5px;
    aspect-ratio: 1 / 1;
}

#character_sort_order {
    flex: 1;
    border-radius: 5px;
    margin: 0;
    min-width: 75px;
}

#character_search_bar {
    flex: 1;
    margin-bottom: 0;
}

#rm_button_search {
    font-size: 1.1em;
    margin: 0 2px;
}

#persona_search_bar {
    min-width: 80px;
}

#persona_sort_order {
    max-width: 4em;
}

#persona-management-block .paginationjs-nav {
    width: max-content;
}

#persona-management-block .avatar_container_states .menu_button {
    padding: 3px 5px;
    pointer-events: initial;
}

#persona_controls .persona_name {
    text-overflow: ellipsis;
    overflow: hidden;
    text-align: left;
    white-space: nowrap;
    font-size: calc(var(--mainFontSize) * 1.25);
    opacity: 0.5;
}

#persona_connections_buttons {
    margin-bottom: 5px;
}

input[type=search]::-webkit-search-cancel-button {
    -webkit-appearance: none;
    height: 1em;
    width: 1em;
    border-radius: 50em;
    background-color: var(--SmartThemeBodyColor);
    mask:  no-repeat 50% 50%;
    background-size: contain;
    opacity: 0;
    pointer-events: none;
    cursor: pointer;
}

input[type=search]:focus::-webkit-search-cancel-button {
    opacity: .5;
    pointer-events: all;
}

.bogus_folder_select,
.character_select {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 5px;
    border-radius: 10px;
    cursor: pointer;
    margin-bottom: 1px;
}

.character_select.inline_avatar,
.missing-avatar.inline_avatar {
    padding: unset;
    border-radius: var(--avatar-base-border-radius-round);
    font-size: 20px;
}



.ch_name {
    font-weight: bolder;
}

.character_name_block {
    display: flex;
    align-items: baseline;
    flex-direction: row;
    gap: 5px;
    margin-bottom: 6px;
}

.character_name_block_sub_line {
    position: absolute;
    right: 0px;
    top: calc(var(--mainFontSize) + 2px);
    font-size: calc(var(--mainFontSize) * 0.6);
    color: var(--grey7070a);
}

.character_name_block .ch_add_placeholder {
    display: none;
}

.ch_avatar_url {
    font-style: italic;
}

.bogus_folder_select .avatar,
.character_select .avatar {
    align-self: center;
}

.ch_description {
    font-size: calc(var(--mainFontSize) * 0.8);
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    width: 100%;
    margin-top: -5px;
}

.mes_block .ch_name {
    max-width: 100%;
    min-height: 22px;
    align-items: flex-start;
}


#rm_print_characters_block .character_select_container,
#rm_print_characters_block .group_select_container {
    position: relative;
}

.character_name_block .ch_name,
.avatar-container .ch_name {
    flex: 1 1 auto;
    white-space: nowrap;
    overflow: hidden;
    text-wrap: nowrap;
    text-overflow: ellipsis;
    display: block;
}

.avatar-container .ch_additional_info,
.character_name_block .character_version {
    text-overflow: ellipsis;
    overflow: hidden;
    text-wrap: nowrap;
    max-width: 50%;
}

#rm_print_characters_block .character_name_block> :last-child {
    flex: 0 100000 auto;

    overflow: hidden;
    text-wrap: nowrap;
    text-overflow: ellipsis;
}

.bogus_folder_select:hover,
.character_select:hover,
.avatar-container:hover {
    background-color: var(--white30a);
}



#bg_menu {
    cursor: pointer;
    position: fixed;
    z-index: 3001;
}

.bg_list {
    display: flex;
    flex-wrap: wrap;
    width: calc(var(--sheldWidth) - 15px);
    max-width: 100vw;
    max-width: 100dvw;
    justify-content: space-evenly;
}

.input-file {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
}


#form_create {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow-y: auto;
    padding: 0 2px;
}

.avatar_div {
    display: flex;
    width: 100%;
    flex-wrap: wrap;
    margin-top: 0px;
    align-items: center;
}

#avatar-and-name-block {
    justify-content: space-between;
    display: flex;
    flex-wrap: wrap;
}

.ch_fav_icon {
    filter: drop-shadow(1px 1px 2px black);
    color: var(--golden);
    font-size: 14px;
    order: -1;
    margin-left: -75px;
    padding-right: 54px;
    margin-top: 3px;
    position: relative;
}

#rm_group_top_bar:not(:has(#rm_group_activation_strategy option[value="0"]:checked)) label:has(#rm_group_allow_self_responses) {
    display: none;
}

.group_member .queue_position:not(:empty)::before {
    content: "#";
}

.group_member .queue_position {
    margin-right: 0.75rem;
    font-size: calc(var(--mainFontSize) * 0.9);
}

.group_member.is_queued {
    outline: 2px solid var(--golden);
}

.group_member.is_active {
    outline: 2px solid var(--active);
}

.character_select.is_fav .avatar,
.group_select.is_fav .avatar,
.group_member.is_fav .avatar,
.avatar.is_fav {
    outline: 2px solid var(--golden);
}

.character_select.is_fav .ch_name,
.group_select.is_fav .ch_name,
.group_member.is_fav .ch_name {
    color: var(--golden);
}

.avatar.is_active {
    outline: 2px solid var(--active);
}

#fav_chara_wrap {
    display: flex;
    margin: 5px 0px;
}

#fav_chara {
    border: none;
    font-size: var(--mainFontSize);
    display: flex;
}

#name_div {
    width: 100%;
}

#create_button {
    display: none;
}

.suggested_replies {
    display: none;
}

.last_mes .suggested_replies {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-bottom: 5px;
}

.suggested_reply {
    display: flex;
    padding: 5px;
    margin-right: 5px;
    border-radius: 5px;
    font-weight: 500;
    color: var(--SmartThemeQuoteColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    cursor: pointer;
    transition: var(--animation-duration-2x);
}

.avatar-container {
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 5px;
    margin: 1px;
    padding: 5px;
    border-radius: 10px;
    cursor: pointer;
    margin-bottom: 1px;
    width: 100%;
    outline: var(--avatar-base-border-radius) solid transparent;
    border: var(--avatar-base-border-radius) solid transparent;
}

.avatar-container .character_select_container {
    flex-grow: 1;
}

grammarly-extension {
    z-index: 35;
}

.avatar_div .avatar {

    display: flex;
    justify-content: center;
    align-items: center;
    align-self: center !important;
    width: 100%;
    height: 100%;

    margin: 10px;
}

#avatar_controls {
    height: 100%;
    width: 100%;
    flex-grow: 1;
    justify-content: flex-end;
    flex-flow: column;
    padding: 5px 5px 10px 0;
}

#description_div,
#first_message_div {
    display: flex;
    align-items: center;
}

#creators_notes_div {
    align-items: baseline;
}

#creator_notes_spoiler:empty,
#creator_notes_empty,
#creators_note_desc_hidden {
    display: none;
}

#creator_notes_spoiler:empty~#creator_notes_empty {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    font-size: calc(var(--mainFontSize) * 0.9);
    color: var(--SmartThemeEmColor);
}

.alternate_greeting details {
    padding: 2px;
}

.alternate_greeting:first-of-type .move_up_alternate_greeting,
.alternate_greeting:last-of-type .move_down_alternate_greeting {
    filter: brightness(75%) grayscale(1);
    opacity: 0.5;
    pointer-events: none;
}

.alternate_greeting summary {
    list-style-position: outside;
    margin-left: 1em;
    padding-left: 5px;
}

.alternate_greeting textarea {
    field-sizing: content;
    max-height: 50dvh;
}

.alternate_greeting summary::marker,
.alternate_greeting summary strong {
    cursor: pointer;
}

.buttons_block {
    display: flex;
    flex: 1;
    gap: 5px;
    align-items: center;
    justify-content: end;
    flex-wrap: wrap;
}

.buttons_block .menu_button {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 5px;
    margin: 0;
    filter: grayscale(0.5);
}

.red_button,
.redWarningBG {
    background-color: var(--crimson70a) !important;
}

.red_button:hover,
.redWarningBG:hover {
    background-color: var(--fullred) !important;
}

#result_info {
    font-size: calc(var(--mainFontSize) * 0.9);
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 1px 3px;
}

#result_info_text {
    display: flex;
    flex-direction: column;
    line-height: 0.9;
    text-align: right;
}

#result_info .right_menu_button {
    padding: 4px;
}



#bulk_tag_popup,
#dialogue_popup {
    width: 500px;
    max-width: 90vw;
    max-width: 90dvw;
    position: absolute;
    z-index: 9999;
    margin-left: auto;
    margin-right: auto;
    left: 0;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    text-align: center;
    box-shadow: 0px 0px 14px var(--black70a);
    border: 1px solid var(--SmartThemeBorderColor);
    padding: 4px;
    background-color: var(--SmartThemeBlurTintColor);
    border-radius: 10px;
    max-height: 90vh;
    max-height: 90dvh;
    display: flex;
    flex-direction: column;
    overflow-y: hidden;
    overflow-x: hidden;
}

.rm_stat_block {
    display: flex;
    justify-content: space-between;
}

.large_dialogue_popup {
    height: 90vh !important;
    height: 90dvh !important;
    max-width: 90vw !important;
    max-width: 90dvw !important;
}

.wide_dialogue_popup {



    min-width: var(--sheldWidth);
}

.wider_dialogue_popup {
    min-width: 750px;
    max-width: 90%;
}


@media (max-width: calc(750px / 0.9)) {
    .wider_dialogue_popup {
        min-width: 90%;
    }
}

.transparent_dialogue_popup {
    background-color: transparent;
    box-shadow: none;
    border: none;
}

.transparent_dialogue_popup:focus-visible {
    outline: none;
}

#dialogue_popup .horizontal_scrolling_dialogue_popup {
    overflow-x: unset !important;
}

#dialogue_popup .vertical_scrolling_dialogue_popup {
    overflow-y: unset !important;
}

#bulk_tag_popup_holder,
#dialogue_popup_holder {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow-y: hidden;
    padding: 0 10px;
}

#dialogue_popup_text {
    flex-grow: 1;
    overflow-y: auto;
    height: 100%;
}

#dialogue_popup_controls {
    margin-top: 10px;
    display: flex;
    align-self: center;
    gap: 20px;
}

#bulk_tag_popup_reset,
#bulk_tag_popup_remove_mutual,
#dialogue_popup_ok {
    background-color: var(--crimson70a);
    cursor: pointer;
}

#bulk_tag_popup_reset:hover,
#bulk_tag_popup_remove_mutual:hover,
#dialogue_popup_ok:hover {
    background-color: var(--crimson-hover);
}

#bulk_tags_avatars_block {
    max-height: 70vh;
}

#dialogue_popup_input {
    margin: 10px 0 0 0;
    width: 100%;
}

#bulk_tag_popup_cancel,
#dialogue_popup_cancel {
    cursor: pointer;
}

#dialogue_del_mes {
    width: 100%;
    margin-left: auto;
    margin-right: auto;
    margin-top: 4px;
    text-align: center;
    padding: 0;
    height: min-content;
}

#dialogue_del_mes_ok {

    display: inline-block;
    background-color: var(--crimson70a);
    cursor: pointer;
}

#dialogue_del_mes_cancel {
    display: inline-block;
    cursor: pointer;
}

.menu_button {
    color: var(--SmartThemeBodyColor);
    filter: grayscale(0.5);
    background-color: var(--SmartThemeBlurTintColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    padding: 3px 5px;
    width: fit-content;
    cursor: pointer;
    margin: 5px 0;
    transition: var(--animation-duration-2x);
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
}

.menu_button.fa-fw {

    min-width: calc(1.25em + 12px);
}

.menu_button:not(.disabled):not([disabled]):hover,
.menu_button:not(.disabled):not([disabled]).active {
    background-color: var(--white30a);
}

#dialogue_del_mes .menu_button {
    margin-left: 25px;
    margin-right: 25px;
}

#shadow_popup {
    backdrop-filter: var(--SmartThemeBackdropFilter2x);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter2x);
    background-color: var(--black30a);
    display: none;
    opacity: 0.0;
    position: absolute;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    z-index: 9999;
    top: 0;
}

#bgtest {
    display: none;
    width: 100vw;
    width: 100dvw;
    height: 100vh;
    height: 100dvh;
    position: absolute;
    z-index: -100;
    background-color: red;
}

.prompt_order {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    width: 100%;
    padding: 5px;
}

.prompt_order>div {
    padding: 5px;
    padding-left: 30px;
    width: 100%;
    border-radius: 5px;
    color: var(--SmartThemeBodyColor);
    background-color: var(--black30a);
    border: 1px solid var(--SmartThemeBorderColor);
    cursor: grab;
    transition: background-color var(--animation-duration-2x) ease-in-out;
    position: relative;
    user-select: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    column-gap: 10px;
}

.prompt_order>div>span:first-child {
    flex-grow: 1;
}

.prompt_order:not(.ui-sortable-disabled)>div:hover {
    background-color: var(--SmartThemeBorderColor);
}

.prompt_order>div::after {
    content: "☰";
    left: 8px;
    position: absolute;
}

.prompt_order .disabled {
    opacity: 0.5;
    filter: grayscale(0.5);
}

.ui-sortable-disabled,
.prompt_order.ui-sortable-disabled>div {
    cursor: not-allowed;
}

.prompt_order .toggle_button {
    padding-right: 0;
}

.prompt_order .toggle_button::after {
    content: '☑';
}

.prompt_order .disabled .toggle_button::after {
    content: '☐';
}


.online_status {
    opacity: 0.85;
    margin-top: 4px;
    margin-bottom: 12px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
    border-radius: 8px;
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 60%, transparent);
    border: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 40%, transparent);
    font-size: calc(var(--mainFontSize) * 0.9);
}

.online_status_indicator.success {
    background-color: #22c55e;
    box-shadow: 0 0 6px rgba(34, 197, 94, 0.4);
}

.online_status_indicator {
    border-radius: 100%;
    width: 10px;
    height: 10px;
    min-width: 10px;
    background-color: #ef4444;
    box-shadow: 0 0 6px rgba(239, 68, 68, 0.4);
    display: inline-block;
    transition: background-color var(--animation-duration-2x), box-shadow var(--animation-duration-2x);
}

.online_status_text {
    margin-left: 0;
    display: inline-block;
}

#horde_model {
    height: 150px;
}

.horde_model_title {
    display: flex;
    flex-direction: row;
    align-items: center;
    column-gap: 20px;
}

.horde-model-description {
    -webkit-line-clamp: 3;
    line-clamp: 3;
    font-size: 0.9em;
    overflow: hidden;
    text-overflow: ellipsis;
}

.drag-handle {
    cursor: grab;

    user-select: none;
}

#form_rename_chat {
    display: flex;
    align-items: center;
    flex: 1;
    opacity: 0.8;
    gap: 5px;
}




#debug-export-btn {
    width: auto;
    min-width: max-content;
    max-width: 100%;
    white-space: nowrap;
    display: inline-flex;
    writing-mode: horizontal-tb;
    text-orientation: mixed;
    gap: 0.35em;
}

#account_controls #debug-export-btn {
    flex: 0 0 auto;
}

#dialogue_del_mes {
    display: none;
}

.for_checkbox {
    display: block;
}

input[type='checkbox'] {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    outline: 1px solid var(--grey5020a);
    position: relative;
    width: var(--mainFontSize);
    height: var(--mainFontSize);
    overflow: hidden;
    border-radius: 3px;
    border: 1px solid var(--SmartThemeBorderColor);
    background-color: var(--SmartThemeBodyColor);
    box-shadow: inset 0 0 2px 0 var(--SmartThemeShadowColor);
    cursor: pointer;
    transform: translateY(-0.075em);
    flex-shrink: 0;
    place-content: center;
    filter: brightness(1.2);
    display: grid;
}

input[type="checkbox"]::before {
    content: "";
    width: 0.65em;
    height: 0.65em;
    transform: scale(0);
    transition: var(--animation-duration) transform ease-in-out;
    box-shadow: inset 1em 1em var(--SmartThemeCheckboxTickColor);
    transform-origin: bottom left;
    clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
}

input[type="checkbox"]:checked::before {
    transform: scale(1);
}

input[type="checkbox"]:disabled {
    color: grey;
    cursor: not-allowed;
}

input[type='checkbox'].del_checkbox {
    display: none;
    opacity: 0.7;
    margin-top: 12px;
    margin-right: 12px;
}


#user_avatar_block {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-around;
    padding: 1px;
}

.avatar-container .avatar {
    cursor: pointer;
    border-radius: var(--avatar-base-border-radius-round);
    align-self: center;
    outline: var(--avatar-base-border-radius) solid transparent;
    flex: unset;
}

.avatar-container.selected {
    border: var(--avatar-base-border-radius) solid rgba(255, 255, 255, 0.7);
}

.avatar-container.default_persona .avatar {
    outline: var(--avatar-base-border-radius) solid var(--golden);
}

.avatar-container .avatar_state .fa-lock {
    color: var(--active);
}

.avatar-container:not(.locked_to_chat) .locked_to_chat_label {
    display: none;
}

.avatar-container:not(.locked_to_character) .locked_to_character_label {
    display: none;
}

#lock_persona_default.locked i.icon {
    color: var(--golden);
}

#lock_user_name.locked .icon,
.avatar-container.locked_to_chat .locked_to_chat_label .icon {
    color: var(--SmartThemeQuoteColor);
}

#lock_persona_to_char.locked .icon,
.avatar-container.locked_to_character .locked_to_character_label .icon {
    color: var(--active);
}

#lock_user_name.locked {
    border-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 50%, var(--SmartThemeBorderColor));
}

#lock_persona_to_char.locked {
    border-color: color-mix(in srgb, var(--active) 50%, var(--SmartThemeBorderColor));
}

#user_avatar_block .avatar_upload {
    cursor: pointer;
    width: 60px;
    height: 60px;
    background: var(--grey30);
    border-radius: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 3rem;
}

#form_upload_avatar {
    display: none !important;
}

.range-block {
    height: min-content;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 5px;
    justify-content: space-between;
}

.range-block-title {
    margin: 0;
    padding: 0;
    width: 100%;
    text-align: center;

}

.range-block-counter {
    margin-left: 5px;


    font-size: calc(var(--mainFontSize) * 0.95);
    color: var(--SmartThemeBodyColor);
    flex: 1;
    gap: 5px;
    display: flex;
}

.toggle-description {
    width: max-content;
    margin-left: 5px;
    margin-right: 15px;
    font-size: calc(var(--mainFontSize) * 0.85);
    color: var(--SmartThemeEmColor);
    text-align: center;
}

.range-block-counter input {
    display: block;
    cursor: text;
    background-color: var(--black30a);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    padding: 2px;
    flex: 1;
    text-align: center;
    width: 75px;
}

.neo-range-input {
    display: block;
    cursor: text;
    background-color: var(--black30a);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 0 0 5px 5px;
    padding: 2px;
    padding-left: 1em;
    padding-top: 5px;
    text-align: center;
    width: 100%;
}

.neo-range-slider {
    -webkit-appearance: none !important;
    appearance: none !important;
    margin: 0 !important;
    margin-top: 7px !important;
    padding: 0 !important;
    width: 100% !important;
    height: 5px !important;
    background: var(--SmartThemeBodyColor) !important;
    border-radius: 7px 7px 0 0 !important;
    background-size: 70% 100% !important;
    background-repeat: no-repeat !important;
    box-shadow: inset 0 0 2px var(--black50a) !important;
    cursor: ew-resize !important;
    filter: brightness(0.75)
}


.drawer-content.openDrawer .neo-range-slider {
    z-index: 1;
}

.neo-range-slider:hover,
input[type="range"]:hover {
    filter: brightness(1.25);
}

.neo-range-slider:focus-visible,
input[type="range"]:focus-visible {
    outline: 1px solid var(--interactable-outline-color);
}

.range-block-range {
    margin: 0;
    flex: 5;
}

input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    margin: 0;
    padding: 0;
    width: 100%;
    height: 5px;
    background: var(--SmartThemeBodyColor);
    border-radius: 15px;
    background-size: 70% 100%;
    background-repeat: no-repeat;
    box-shadow: inset 0 0 2px black;
    cursor: ew-resize;
    transition: all var(--animation-duration-2x) ease-in-out;
    filter: brightness(0.75);
}

input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    position: relative;

    -webkit-appearance: none;
    height: 15px;
    width: 15px;
    border-radius: 50%;
    background: var(--SmartThemeCheckboxTickColor);
    border: 2px solid var(--SmartThemeBodyColor);
}

.doubleRangeContainer {
    display: flex;
    --markerWidth: 15px;
    container-type: inline-size;
    container-name: doubleRangeContainer;

    >.doubleRangeInputContainer {
        flex: 0 0 50%;
        overflow: hidden;
        position: relative;

        >datalist {
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            font-size: x-small;

            >option {
                flex: 0 0 0;
                width: 0;
                display: flex;
                justify-content: center;
            }
        }

        @container doubleRangeContainer (max-width: 200px) {
            >datalist {
                height: 2.5em;
            }

            &:nth-child(1)>datalist>option {
                transform: rotate(-45deg);
                transform-origin: bottom right;
            }

            &:nth-child(2)>datalist>option {
                transform: rotate(45deg);
                transform-origin: bottom left;
            }
        }

        >input::-webkit-slider-thumb {
            z-index: 2;
        }

        &:after {

            --shift: 2px;

            --inputWidth: calc(100% - 1em);

            --inputPadding: calc(max(20px, var(--inputWidth) * 0.2));

            --rangeWidth: calc(var(--inputWidth) - var(--inputPadding) - var(--markerWidth));

            --zeroOffset: calc(var(--inputPadding) + var(--markerWidth) / 2);
            content: '';
            position: absolute;
            top: 11px;
            width: calc(var(--value) / 2 * var(--rangeWidth) + var(--zeroOffset) + var(--shift));
            height: 5px;
            background-color: var(--SmartThemeQuoteColor);
            box-shadow: inset 0 0 2px black;
        }

        &:nth-child(1) {
            --value: 0;
            padding-left: 1em;

            >input {
                direction: rtl;
                position: relative;
                padding-right: max(20px, 20%);
            }

            >datalist {
                direction: rtl;
                padding-right: calc(var(--markerWidth)/2 + max(20px, 20%));
                padding-left: calc(var(--markerWidth)/2 - 2px);
            }

            &:after {
                right: -2px;
            }
        }

        &:nth-child(2) {
            --value: 0;
            padding-right: 1em;

            >input {
                position: relative;
                padding-left: max(20px, 20%);
            }

            >datalist {
                padding-left: calc(var(--markerWidth)/2 + max(20px, 20%));
                padding-right: calc(var(--markerWidth)/2 - 2px);
            }

            &:after {
                left: -2px;
            }
        }
    }
}



.note-link-span {
    color: var(--SmartThemeQuoteColor);
    display: inline-block;
    opacity: 0.5;
    margin: 0 5px;
    text-align: center;

    transition: all var(--animation-duration-2x);
}

.topRightInset {
    position: absolute;
    top: 6px;
    right: 23px;
}

.note-link-span:hover,
.note-link-span-lrg:hover {
    opacity: 1;
}

.nice-link {
    color: var(--SmartThemeBodyColor);
    opacity: 0.5;
    font-weight: 400;
    text-decoration: none;
    border-bottom: 2px dashed red;
    transition: var(--animation-duration-2x);
}

.whitespacenowrap {
    white-space: nowrap;
}

#chartokenwarning a {
    color: var(--SmartThemeBodyColor);
}

#char-management-dropdown {
    height: auto;
    margin-bottom: 0;
}

#tagInput {
    height: 26px;
    margin-bottom: 0;
}

.nice-link:hover {
    opacity: 1;
}

.mes_buttons,
.extraMesButtons {

    position: relative;
    display: flex;
    gap: 4px;
    flex-wrap: nowrap;
    justify-content: flex-end;
    transition: all var(--animation-duration-2x);
    overflow-x: hidden;
    padding: 1px;
}

.extraMesButtons {
    display: none;
}

.mes_button,
.extraMesButtons>div {
    cursor: pointer;
    transition: opacity var(--animation-duration-2x) ease-in-out;
    filter: drop-shadow(0px 0px 2px black);
    opacity: 0.3;
    padding: 1px 3px;
}

.mes_button:hover,
.extraMesButtons>div:hover {
    opacity: 1;
}

.mes_bookmark {
    display: none;
}

.mes:not([bookmark_link='']) .mes_bookmark {
    display: inline-block;
}

.mes:not([bookmark_link='']) .mes_create_bookmark {
    display: none;
}

.mes_edit_buttons {
    display: none;
    flex-direction: row;
    column-gap: 5px;
    float: right;
    cursor: pointer;
    padding-bottom: 5px;
    filter: drop-shadow(0px 0px 2px black);
    transition: var(--animation-duration-2x) ease-in-out;
}

.mes_reasoning_actions {
    margin: 0;
    margin-top: 0.5em;
    margin-bottom: 0.5em;
}

.mes_edit_buttons .menu_button,
.mes_reasoning_actions .edit_button {
    opacity: 0.5;
    padding: 0px;
    font-size: 1rem;
    height: 2rem;
    margin-top: 0;
    margin-bottom: 0;
    aspect-ratio: 1 / 1;
    display: flex;
    justify-content: center;
    align-items: center;
}

.mes_reasoning_actions .edit_button {
    opacity: 1;
    filter: brightness(0.7);
}

.mes_reasoning_edit_cancel,
.mes_edit_cancel.menu_button {
    background-color: var(--crimson70a);
}

.mes_reasoning_edit_done,
.mes_edit_done.menu_button {
    background-color: var(--okGreen70a);
}

.mes_edit_buttons .menu_button:hover {
    opacity: 1;
}

.reasoning_edit_textarea,
.edit_textarea {
    padding: 5px;
    margin: 0;
    outline: none;
    background-color: var(--black50a);
    line-height: calc(var(--mainFontSize) + .25rem);
    max-height: 75vh;
    max-height: 75dvh;
    field-sizing: content;
}

body:is([data-generating="true"], [data-swiping="true"]) :is(
    #send_but,
    #mes_continue,
    #mes_impersonate,
    #chat .last_mes .mes_buttons,
    #chat .last_mes .mes_reasoning_actions) {
    display: none;
}

#anchor_order {
    margin-bottom: 15px;
}

#anchor_checkbox,
#power-user-option-checkboxes {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
}

#anchor_checkbox label,
#power-user-option-checkboxes label,
.checkbox_label,
.auto_continue_settings_block {
    display: flex;
    flex-direction: row;
    column-gap: 5px;
    align-items: baseline;
}

.auto_continue_settings_block {
    margin-top: 10px;
}

.auto_continue_settings_block label {
    flex: 1;
    display: flex;
    flex-direction: column;
}

#shadow_character_popup {
    backdrop-filter: var(--SmartThemeBackdropFilter);
    background-color: var(--black70a);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);
    display: none;
    opacity: 1.0;
    position: absolute;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    z-index: 2058;
}

#character_popup {
    display: none;
    background-color: var(--SmartThemeBlurTintColor);
    backdrop-filter: var(--SmartThemeBackdropFilter2x);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter2x);

    min-width: 100px;
    max-width: var(--sheldWidth);
    height: calc(100vh - 84px);
    height: calc(100dvh - 84px);
    min-height: calc(100vh - 84px);
    min-height: calc(100dvh - 84px);
    max-height: calc(100vh - 84px);
    max-height: calc(100dvh - 84px);
    position: absolute;
    z-index: 4001;
    margin-left: auto;
    margin-right: auto;
    left: 0;
    right: 0;
    top: var(--topBarBlockSize);
    box-shadow: 0 0 20px var(--black70a);
    padding: 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 0 0 10px 10px;
    overflow-y: auto;
}

#character_popup h3 {
    margin-top: 0;
    margin-bottom: 0;
    margin-left: 0;
    display: inline;
}

h4 {
    margin: 5px 0;
}

h5 {
    margin: 5px 0;
}

#character_popup h5 {
    color: var(--grey50);
}


#character_popup_text {
    align-items: center;
}

#personality_textarea {
    width: 100%;
}

#mes_example_div {
    height: 100%;
    display: flex;
    flex-grow: 1;
}

#scenario_pole {
    width: 100%;
    margin-left: 0;
}

#mes_example_textarea {
    width: 100%;
    height: 100%;
    margin-left: 0;
}

#character_popup_ok {
    cursor: pointer;
    display: none;
    height: 40px;
    margin-top: 15px;
    margin-left: 36px;
    backdrop-filter: var(--SmartThemeBackdropFilter);
    background-color: var(--black70a);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);
    width: 110px;
    text-align: center;
}

#shadow_select_chat_popup {
    display: none;
    opacity: 1.0;
    position: absolute;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    z-index: 4100;
    top: 0;
    background-color: var(--black70a);
    backdrop-filter: var(--SmartThemeBackdropFilter);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);
}

#select_chat_popup {
    display: flex;
    flex-direction: column;
    max-width: var(--sheldWidth);
    height: min-content;
    max-height: calc(100vh - var(--topBarBlockSize));
    max-height: calc(100dvh - var(--topBarBlockSize));
    min-height: 100px;
    position: absolute;
    z-index: 2066;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    margin-top: auto;
    margin-bottom: auto;
    margin-left: auto;
    margin-right: auto;
    box-shadow: 0px 0px 20px black;
    padding: 10px;
    background-color: var(--SmartThemeBlurTintColor);
    border-radius: 10px;
    overflow-y: hidden;
    border: 1px solid var(--SmartThemeBorderColor);
}

#export_div {
    cursor: pointer;
}

#select_chat_div,
.swipe_picker_div {
    padding: 0;
    height: 100%;
    overflow-y: auto;
}

#select_chat_div hr,
.swipe_picker_div hr {
    margin: 0;
}

.select_chat_block_wrapper {
    cursor: pointer;
}

.select_chat_block,
.swipe_picker_block {
    border-radius: 5px;
    margin-top: 5px;
    border: 1px solid var(--SmartThemeBorderColor);
    padding: 5px 7px;
}

.select_chat_block:hover,
.swipe_picker_block:hover {
    background-color: var(--white30a);
}

.select_chat_block[highlight],
.swipe_picker_block[highlight] {
    background-color: var(--cobalt30a);
}

.swipe_picker_block {
    cursor: pointer;
    -webkit-user-select: none;
    user-select: none;
}

.swipe_picker_block .select_chat_block_mes {
    text-align: left;
}

.swipe_picker_block .select_chat_actions {
    align-items: baseline;
}

.swipe_picker_expand_toggle {
    display: none !important;
}

.swipe_picker_block:has(.swipe_picker_expand_toggle:checked) .select_chat_block_mes {
    display: block;
    -webkit-line-clamp: unset;
    line-clamp: unset;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

.swipe_picker_expand_label {
    cursor: pointer;
    opacity: 0.5;
}

.swipe_picker_expand_label:hover {
    opacity: 1;
}

.swipe_picker_copy {
    cursor: pointer;
    opacity: 0.5;
}

.swipe_picker_copy:hover {
    opacity: 1;
}

.swipe_picker_block:has(.swipe_picker_expand_toggle:checked) .swipe_picker_expand_label {
    transform: rotate(180deg);
}

.select_chat_block .avatar {
    grid-row: span 2;
}

.select_chat_block_filename_item {
    opacity: 0.5;
    width: fit-content;
}

.select_chat_block_filename {
    flex: 1
}

.renameChatButton,
.exportRawChatButton,
.exportChatButton {
    cursor: pointer;
}

.select_chat_block_mes {
    font-size: calc(var(--mainFontSize) - .25rem);
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    line-clamp: 3;
    overflow: hidden;
}

.PastChat_cross {
    width: 15px;
    height: 15px;
    cursor: pointer;
    opacity: 0.4;
}


.PastChat_cross:not(.disabled):hover {
    color: red;
    filter: drop-shadow(0 0 2px red);
    -webkit-animation: infinite-spinning 1s ease-out 0s infinite normal;
    animation: infinite-spinning 1s ease-out 0s infinite normal;
}

.swipe_picker_delete.disabled {
    cursor: default !important;
    opacity: 0.2;
}

.swipe_picker_delete.disabled:hover {
    cursor: default !important;
    color: inherit;
    filter: none;
    -webkit-animation: none;
    animation: none;
    opacity: 0.2 !important;
}

#export_character_div {
    display: grid;
    grid-template-columns: 340px auto;
}

body .ui-autocomplete {
    max-height: 300px;
    overflow-y: auto;
}

body .ui-front {
    z-index: 10000;
}


body .ui-slider-handle {
    background-color: var(--SmartThemeBlurTintColor);
    border: 1px solid var(--SmartThemeBorderColor) !important;
    border-radius: 5px;
    outline: 1px solid var(--grey5020a);
    box-shadow: 0 0 3px var(--black50a);
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
    width: 50px !important;
    padding: 0 5px;
    text-align: center;
    margin-left: 0;
    opacity: 1 !important;
    transition: filter var(--animation-duration-2x);
    filter: brightness(1.2);
}

.ui-slider-handle.ui-state-default {
    color: var(--SmartThemeBodyColor);
    background: var(--SmartThemeBlurTintColor);
}

.ui-slider-handle:focus {
    outline: none;
}

.ui-slider-handle.ui-state-hover {
    color: var(--SmartThemeBodyColor);
    background: var(--SmartThemeBlurTintColor);
    filter: brightness(1.2)
}

.ui-slider-handle.ui-state-active {
    color: var(--SmartThemeBodyColor);
    background: var(--SmartThemeBlurTintColor);
    filter: brightness(1.5);
    border-color: var(--SmartThemeBorderColor) !important;
}

body .ui-widget-content {
    background-color: var(--SmartThemeBlurTintColor);
    border: 1px solid var(--SmartThemeBorderColor) !important;
    border-radius: 10px;
    box-shadow: 0 0 3px var(--black50a);
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
    backdrop-filter: var(--SmartThemeBackdropFilter2x);
    color: var(--SmartThemeBodyColor);
}

.ui-slider {
    margin: 5px 0;
    outline: 1px solid var(--grey5050a);
    border-radius: 5px !important;
}

body .ui-widget-content .ui-state-active:not(.ui-slider-handle) {
    margin: unset !important;
}

body .ui-widget-content .ui-menu-divider {
    display: none;
}

body .ui-widget-content .ui-menu-item-wrapper {
    background: unset;
    border: unset;
}

body .ui-widget-content li {
    padding: 5px;
    text-decoration: none;
    display: flex;
    align-items: center;
    cursor: pointer;
    opacity: 0.5;
    transition: opacity var(--animation-duration-2x);
}

body .ui-widget-content li:hover {

    opacity: 1;
}

#group_avatar_preview .missing-avatar {
    display: inline;
    vertical-align: middle;
}

body.big-avatars .group_select .missing-avatar {
    display: flex;
    justify-content: center;
    align-items: center;
}

body.big-avatars .missing-avatar {
    width: calc(var(--avatar-base-width)* var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height)* var(--big-avatar-height-factor));
}

.missing-avatar {
    font-size: 36px;
    width: var(--avatar-base-width);
    height: var(--avatar-base-height);
    text-align: center;
}

.userSettingsInnerExpandable {
    border: 1px solid;
    border-color: var(--SmartThemeBorderColor);
    border-radius: 5px;
    padding: 2px 5px !important;
    margin: 5px 0;
}

.warning {
    color: var(--warning);
    font-weight: bolder;
}

.slider_hint {
    display: flex;
    flex-direction: row;
    align-items: baseline;
    justify-content: space-between;
    width: 100%;
    position: relative;
}

#talkativeness_expander {
    flex: 1;
}

#talkativeness_div input[type="range"] {
    width: 100%;
}

.slider_hint span {
    font-size: calc(var(--mainFontSize) - .25rem);
}

.slider_hint span:nth-child(2) {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
}

p {
    margin-bottom: 16px;
    margin-top: 0;
}

h1 {
    font-size: calc(var(--mainFontSize) + 1rem);
    line-height: 32px;
    margin-bottom: 22px;
}

h2 {
    margin-top: 5px;
    margin-bottom: 22px;
}

.right_menu_button h2 {
    margin-top: 0;
    margin-bottom: 0;
}

.right_menu_button img {
    display: block;
    cursor: pointer;
    height: 26px;
}

a {
    color: orange;
    color: var(--SmartThemeQuoteColor);
    text-decoration: none;
}

a:hover {
    filter: brightness(1.25);
}

#export_format_popup {
    display: none;
    z-index: 9999;
}

#rawPromptPopup {
    inset: 0px auto auto 0px;
    margin: 0px;
    transform: translate(500px, 0px);
    display: block;
    overflow-wrap: break-word;
    white-space: normal;
    max-width: calc(((100vw - 500px) / 2) - 10px);
    max-width: calc(((100dvw - 500px) / 2) - 10px);
    position: absolute;
    z-index: 9999;
    max-height: 90vh;
    max-height: 90dvh;

    height: 49vh;
    height: 49dvh;

    padding: 5px;
    overflow-y: auto;
    display: none;
}

#rawPromptWrapper {
    white-space: pre-wrap;
    word-wrap: break-word;
    width: 100%;
    text-align: start;
    overflow-y: auto;
    max-height: 100%;
}

.list-group {
    display: flex;
    flex-direction: column;
    padding-left: 0;
    margin-top: 0;
    overflow: hidden;
    background-color: var(--SmartThemeBlurTintColor);
    backdrop-filter: var(--SmartThemeBackdropFilter2x);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    box-shadow: 0 0 5px black;
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);
}





#nav-toggle {
    position: fixed;
    right: 13px;
    top: 12px;
    padding: 0;
    margin: 0;
    cursor: pointer;
    height: 0;
    width: 0;
    z-index: 3001;
}

#hidden-divs {
    display: none;
}


.mes .mes_citations_wrapper:empty {
    display: none;
}

.mes .mes_citations_wrapper {
    margin-top: 0.45em;
    padding-right: var(--mes-right-spacing);
}

.mes .mes_citations {
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 6px;
    padding: 0.3em 0.6em;
    font-size: 0.85em;
    opacity: 0.9;
}

.mes .mes_citations_summary {
    cursor: pointer;
    user-select: none;
    font-weight: 600;
    list-style: none;
    display: flex;
    align-items: center;
    gap: 0.4em;
}

.mes .mes_citations_summary::-webkit-details-marker {
    display: none;
}

.mes .mes_citations_list {
    margin: 0.4em 0 0.1em;
    padding-left: 1.3em;
    display: flex;
    flex-direction: column;
    gap: 0.25em;
}

.mes .mes_citation_item {
    line-height: 1.35;
}

.mes .mes_citation_link {
    text-decoration: underline;
    word-break: break-word;
}

.mes .mes_citation_excerpt {
    display: block;
    font-size: 0.92em;
    opacity: 0.78;
    margin-top: 0.1em;
    word-break: break-word;
}


.mes .mes_media_wrapper:empty {
    display: none;
}

.mes .mes_media_wrapper {
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5em;
    padding-right: var(--mes-right-spacing);
}

.mes_media_wrapper:not(:empty)~.mes_file_wrapper:not(:empty) {
    margin-top: 0.5em;
}

.mes .mes_img_container,
.mes .mes_video_container {
    max-width: 100%;

    display: none;
    position: relative;
    width: fit-content;
    transition: all var(--animation-duration);
    border-radius: 5px;
    overflow: hidden;
}

.mes .mes_video_container:has(.mes_video[src]) {
    display: flex;
}

.mes_img {
    max-width: 100%;
    max-height: 40vh;
    image-rendering: -webkit-optimize-contrast;
    cursor: pointer;
}

.mes_img.error {
    visibility: hidden;
    min-height: 100px;
    min-width: 120px;
}

.mes_img_swipes,
.mes_img_controls,
.mes_video_controls {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    display: flex;
    opacity: 0;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    z-index: 1;
    transition: opacity var(--animation-duration) ease-in-out;
    background: linear-gradient(rgba(0, 0, 0, 0.8), transparent);
}

.mes_img_swipes {
    top: unset;
    bottom: 0;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
}


.mes .mes_video_container .mes_img_swipes {
    pointer-events: none;
}

.mes .mes_video_container .mes_img_swipes :is(.mes_img_swipe_left, .mes_img_swipe_right) {
    pointer-events: auto;
}

.mes_img_swipes .right_menu_button,
.mes_img_controls .right_menu_button,
.mes_video_controls .right_menu_button {
    filter: brightness(90%);
    text-shadow: 1px 1px var(--SmartThemeShadowColor) !important;
    padding: 1px;
    height: 1.25em;
    width: 1.25em;
}

.mes_img_swipes .right_menu_button::before,
.mes_img_controls .right_menu_button::before,
.mes_video_controls .right_menu_button::before {

    position: relative;
    top: 0.6125em;
}

.mes_img_swipes .right_menu_button:hover,
.mes_img_controls .right_menu_button:hover,
.mes_video_controls .right_menu_button:hover {
    filter: brightness(150%);
}




.mes_img_container:has(.mes_img.error) .mes_img_swipes,
.mes_img_container:has(.mes_img.error) .mes_img_controls,
.mes_img_container:hover .mes_img_swipes,
.mes_img_container:focus-within .mes_img_swipes,
.mes_img_container:hover .mes_img_controls,
.mes_img_container:focus-within .mes_img_controls,
.mes_video_container:hover .mes_video_controls,
.mes_video_container:has(.mes_video.error) .mes_img_swipes,
.mes_video_container:hover .mes_img_swipes {
    opacity: 1;
}

.mes_media_container:has(.error) .mes_img_controls,
.mes_media_container:has(.error) .mes_img_swipes {
    background: none;
}

.mes .mes_img_container {
    display: flex;
}

body:not(.caption) .mes_img_caption {
    display: none;
}

.mes_img_container:not(.img_swipes) .mes_img_swipes {
    display: none;
}

.mes_img_swipe_counter {
    font-weight: 600;
    filter: drop-shadow(2px 4px 6px black);
    cursor: default;
}

.img_enlarged_holder {

    min-height: 120px;
}

.img_enlarged_holder:has(.zoomed) {
    overflow: auto;
}

.img_enlarged {
    object-fit: contain;
    max-width: 100%;
    height: 100%;
    cursor: zoom-in
}

.img_enlarged.zoomed {
    object-fit: cover;
    width: auto;
    height: auto;
    cursor: zoom-out;
}

.img_enlarged_container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0px;
    height: 100%;
    width: 100%;
}

.img_enlarged_container pre code {
    position: relative;
    display: block;
    overflow-x: auto;
    padding: 1em;
}

.img_enlarged_container pre {
    max-height: 25vh;
    max-height: 25dvh;
    flex-shrink: 0;
    overflow: auto;
}

.popup:has(.img_enlarged.zoomed).large_dialogue_popup {
    height: 100vh !important;
    height: 100dvh !important;
    max-height: 100vh !important;
    max-height: 100dvh !important;
    max-width: 100vw !important;
    max-width: 100dvw !important;
    padding: 0;
}

.popup:has(.img_enlarged.zoomed).large_dialogue_popup .popup-content {
    margin: 0;
    padding: 0;
}

.popup:has(.img_enlarged.zoomed).large_dialogue_popup .img_enlarged_container pre {
    display: none;
}

.popup:has(.img_enlarged.zoomed).large_dialogue_popup .popup-button-close {
    display: none !important;
}

.cropper-container {
    max-width: 100% !important;
}


.mes_video {
    max-width: 100%;
    max-height: 400px;
    background: #000;
}


.mes_video::-webkit-media-controls {
    display: flex !important;
}

.mes_video::-webkit-media-controls-panel {
    background-color: rgba(0, 0, 0, 0.2);
}


.delete-button {
    margin-right: 10px;
    display: inline-flex;
}

#extensions_settings .inline-drawer-toggle.inline-drawer-header,
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header,
#user-settings-block h4,
.standoutHeader {
    background-image: linear-gradient(348deg, var(--white30a)2%, var(--grey30a)10%, var(--black70a)95%, var(--SmartThemeQuoteColor)100%);
    margin-bottom: 5px;
    border-radius: 10px;
    padding: 2px 5px;
    border: 1px solid var(--SmartThemeBorderColor);
    transition: all var(--animation-duration-2x);
}

.standoutHeader.inline-drawer-header {
    padding: 6px 10px;
    margin-bottom: 0;
    border-radius: 8px;
}

.standoutHeader~.inline-drawer-content {
    border: 1px solid var(--SmartThemeBorderColor);
    padding: 8px;
    border-radius: 0 0 8px 8px;
    background-color: color-mix(in srgb, var(--SmartThemeBlurTintColor) 80%, transparent);
    margin-top: -1px;
}

#user-settings-block [name="MiscellaneousToggles"],
#CustomCSS-block,
#CustomCSS-textAreaBlock {
    display: contents;
}

#customCSS {
    flex: 1 1 auto;
    height: 24vh;
    height: 24dvh;
    min-height: 20vh;
    min-height: 20dvh;
    max-height: 40vh;
    width: 100%;
    display: flex;
    flex-direction: column;
}

#customCSS[data-readonly="true"] {
    opacity: 0.72;
}

.luker_custom_css_modal_editor {
    width: 100%;
    height: 65vh;
    min-height: 360px;
    display: flex;
    flex-direction: column;
}

#customCSS_builtin_notice {
    padding: 8px 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 6px;
    align-items: flex-start;
}

#ui_language_select {
    width: 8em;
}

#extensions_settings .inline-drawer-toggle.inline-drawer-header:hover,
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header:hover,
.standoutHeader.inline-drawer-header:hover {
    filter: brightness(150%);
}

.menu_button_icon {
    display: flex;
    align-items: center;
    width: fit-content;
    gap: 5px;
}

.menu_button_icon span {
    font-size: calc(var(--mainFontSize) * 0.9);
}



#top-settings-holder {
    display: flex;
    margin: 0 auto;
    height: var(--topBarBlockSize);
    justify-content: center;
    z-index: 3005;
    position: relative;
    width: var(--sheldWidth);

}

body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #top-bar,
body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #top-settings-holder {
    display: none !important;
}

body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #sheld {
    top: 0;
    height: calc(var(--doc-height) - 1px);
    max-height: calc(var(--doc-height) - 1px);
}

body.luker-immersive-mode.luker-immersive-keep-top-bar #sheld {
    height: calc(var(--doc-height) - var(--topBarBlockSize) - 1px);
    max-height: calc(var(--doc-height) - var(--topBarBlockSize) - 1px);
}

body.luker-immersive-mode #chat {
    max-height: calc(var(--doc-height) - var(--bottomFormBlockSize));
}

#immersiveExitButton {
    display: none;
    position: fixed;
    top: calc(env(safe-area-inset-top, 0px) + 6px);
    right: calc(env(safe-area-inset-right, 0px) + 8px);
    z-index: 10000;
    margin: 0;
    padding: 6px 9px;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.35);
    color: #fff;
    cursor: pointer;
    opacity: 0.45;
    transition: opacity 0.18s ease-in-out;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
}

#immersiveExitButton:hover,
#immersiveExitButton:focus,
#immersiveExitButton:active {
    opacity: 1;
    outline: none;
}

body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #immersiveExitButton {
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

body:has(.drawer-content.maximized) #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)),
body:has(.drawer-content.open) #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)),
body:has(#character_popup.open) #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)) {
    z-index: 4005;
}

.drawer {
    align-items: center;
    justify-content: center;
    display: flex;
    flex-flow: row;
    width: 100%;
}

.drawer-icon {
    display: inline-block;
    cursor: pointer;
    font-size: var(--topBarIconSize);
    padding: 1px 3px;
}

.drawer-icon.openIcon {
    transition: all var(--animation-duration-2x);
}

.drawer-icon.closedIcon {
    opacity: 0.3;
    transition: all var(--animation-duration-2x);
}

.drawer-icon.closedIcon:hover {
    opacity: 1;
}

.code-copy {
    cursor: pointer;
    position: absolute;
    top: 0;
    right: 0;
    height: 22px;
    width: 22px;
    margin: 4px;
    opacity: 0.4;
    display: flex;
    align-items: center;
    justify-content: center;
}

.code-copy:hover {
    opacity: 0.8;
}


.custom-drawer-icon,
.inline-drawer-icon {
    display: block;
    cursor: pointer;
    font-size: calc(var(--mainFontSize) * 1.25);
    background-size: cover;
    background-repeat: no-repeat;
    opacity: 0.6;
    transition: opacity var(--animation-duration-2x), transform var(--animation-duration-2x);
}

.inline-drawer-header:hover .inline-drawer-icon {
    opacity: 0.9;
}

.inline-drawer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 2px;
    cursor: pointer;
    border-radius: 6px;
    transition: background-color var(--animation-duration-2x);
}

.inline-drawer-header:hover {
    background: color-mix(in srgb, var(--SmartThemeBodyColor) 5%, transparent);
}

.inline-drawer-content {
    display: none;
}

.drawer25pWidth {
    flex-basis: calc((var(--sheldWidth) / 4) - 16px);
}

.drawer33pWidth {
    flex-basis: calc((var(--sheldWidth) / 3) - 16px);
}

.drawer-content {
    background-color: var(--SmartThemeBlurTintColor);
    color: var(--SmartThemeBodyColor);
    border-radius: 10px;
    padding: 5px;
    border: 1px solid var(--SmartThemeBorderColor);
    min-width: 450px;
    width: var(--sheldWidth);
    overflow-y: hidden;
    max-height: calc(100vh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));
    max-height: calc(100dvh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));
    display: none;
    position: absolute;
    top: var(--topBarBlockSize);
    left: 0;
    right: 0;
    margin: 0 auto;
    height: 0;
    backdrop-filter: var(--SmartThemeBackdropFilter);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);

    transition-property: height, display;
    transition-duration: var(--animation-duration-2x);
    transition-timing-function: ease-in-out;
    transition-behavior: allow-discrete;
}

#movingDivs>.drawer-content {
    height: unset;
}

.drawer-content.openDrawer {
    display: block;
    height: auto;
    height: calc-size(auto, size);
    overflow-y: auto;

    @supports selector(::-webkit-scrollbar-thumb) {
        animation: hide-scroll var(--animation-duration-2x) backwards;
    }

    @starting-style {
        height: 0;
    }
}

body.movingUI .inline-drawer-maximize {
    display: none;
}

body:not(.movingUI) .drawer-content.maximized {
    width: var(--sheldWidth) !important;
    top: var(--topBarBlockSize) !important;
    margin: 0 auto !important;
    right: 0 !important;
}


.fillRight,
.fillLeft,
#WorldInfo,
#floatingPrompt {
    min-width: 100px !important;
    min-height: 100px !important;
    position: fixed;
}

.fillLeft,
.fillRight {
    width: max(320px, calc((100vw - var(--sheldWidth) - 2px) /2));
    width: max(320px, calc((100dvw - var(--sheldWidth) - 2px) /2));
    max-height: calc(100vh - var(--topBarBlockSize));
    max-height: calc(100dvh - var(--topBarBlockSize));
    height: 0;
    position: fixed;
    top: 0;
    margin: 0;
    box-shadow: none;
    overflow: hidden;
    flex-flow: column;
    min-width: 100px;
}

.fillLeft {
    left: 0;
    right: auto;
}

.fillRight {
    right: 0;
    left: calc(100% - var(--sheldWidth) /2 + var(--sheldWidth) +1px);
    z-index: 3000;
}

.fillLeft.openDrawer,
.fillRight.openDrawer {
    display: flex;
    height: 100%;

    @starting-style {
        height: 0;
    }
}



.scrollableInner {
    overflow-x: hidden;
    height: 100%;
}

.scrollableInnerFull {
    height: 100%;
    overflow-Y: auto;
    overflow-X: hidden;
}

.fillLeft .scrollableInner {
    padding: 0.5em 0.75em 0.5em 0.5em
}

.drawer-content select {
    width: 100%;
    font-size: calc(var(--mainFontSize) * 0.95);
}

.settingsSectionWrap {
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    padding: 5px;
}

.wi-enter-footer-text {
    font-size: calc(var(--mainFontSize) * 0.8);
    color: var(--SmartThemeBodyColor);
}

#openai_api-presets select {
    width: 100%;
}

.template_element {
    display: none !important;
}

.openai_logit_bias_text,
.openai_logit_bias_value {
    flex: 1;
}

.editable-slider-notification {
    position: absolute;
    right: 0px;
    left: 0px;
    margin: 0 auto;
    width: 70%;
    top: 5px;
    padding: 0;
    display: block;
    text-align: center;
}

.openai_logit_bias_form {
    display: flex;
    flex-direction: row;
    column-gap: 10px;
    align-items: center;
}

.openai_logit_bias_list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.openai_logit_bias_list:empty {
    width: 100%;
    height: 100%;
}

.logit_bias_form {
    display: flex;
    flex-direction: row;
    column-gap: 10px;
    align-items: center;
}

.logit_bias_text,
.logit_bias_value {
    flex: 1;
}

.logit_bias_list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.logit_bias_list:empty {
    width: 100%;
    height: 100%;
}

.logit_bias_list:empty::before {
    display: flex;
    align-items: center;
    justify-content: center;
    content: "No items";
    font-weight: bolder;
    width: 100%;
    height: 100%;
    opacity: 0.8;
    min-height: 2.5em;
}

.openai_logit_bias_preset_form {
    display: flex;
    flex-direction: row;
    width: 100%;
    gap: 5px;
    align-items: baseline;
}

#openai_logit_bias_new_entry {
    margin-top: 0.5rem;
}

.openai_logit_bias_preset_form select {
    flex: 1;
}

.openai_logit_bias_list:empty::before {
    display: flex;
    align-items: center;
    justify-content: center;
    content: "No items";
    font-weight: bolder;
    width: 100%;
    height: 100%;
    opacity: 0.8;
    min-height: 2.5em;
}

.openai_restorable,
.title_restorable {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
}

.preset_manager_header_actions {
    align-items: center;
    flex: 0 0 auto;
}

.preset_manager_header_actions .menu_button {
    margin: 0;
}

#openai_api-presets .preset_manager_select_row {
    align-items: center;
    flex-wrap: wrap;
    row-gap: 6px;
    min-width: 0;
}

#openai_api-presets .preset_manager_select_row > select,
#openai_api-presets .preset_manager_select_row > .select2-container {
    flex: 1 1 16rem;
    min-width: min(100%, 16rem);
}

#openai_api-presets .preset_manager_select_row > .select2-container {
    width: auto !important;
}

#openai_api-presets .preset_manager_select_row > .luker-char-bound-preset-badge,
#openai_api-presets .preset_manager_select_actions {
    flex: 0 0 auto;
}

#openai_api-presets .preset_manager_select_actions {
    align-items: center;
    margin-left: auto;
}

.openai_restorable .right_menu_button img {
    height: 20px;
}

#openai_api-presets {
    flex-direction: column;
    container-type: inline-size;
}

@container (max-width: 27rem) {
    #openai_api-presets .preset_manager_select_row > select,
    #openai_api-presets .preset_manager_select_row > .select2-container {
        flex-basis: 100%;
    }

    #openai_api-presets .preset_manager_select_row > .select2-container {
        width: 100% !important;
    }

    #openai_api-presets .preset_manager_select_row > .luker-char-bound-preset-badge {
        margin-left: 0;
        max-width: 100%;
    }

    #openai_api-presets .preset_manager_select_actions {
        flex: 0 0 100%;
        flex-wrap: wrap;
        justify-content: flex-end;
        margin-left: 0;
    }
}

#ReverseProxyWarningMessage {
    display: none;
}

#reverse_proxy_conflict_warning {
    display: none;
}


.reverse_proxy_warning:not(small),
.reverse_proxy_conflict_warning {
    color: var(--warning);
    background-color: color-mix(in srgb, var(--SmartThemeBlurTintColor) 85%, transparent);
    text-shadow: none !important;
    margin-top: 8px !important;
    border-radius: 8px;
    padding: 8px 12px;
    border: 1px solid color-mix(in srgb, var(--warning) 30%, var(--SmartThemeBorderColor));
    border-left: 3px solid var(--warning);
    font-size: calc(var(--mainFontSize) * 0.9);
    line-height: 1.4;
}

.neutral_warning {
    color: var(--warning);
    font-weight: 800;
}

.neutral_warning[data-for] {
    display: none;
}

.max_context_unlocked_block .checkbox_label {
    flex-wrap: wrap;
}


#max_context_unlocked:not(:checked)+div {
    display: none;
}

#rm_group_add_members a,
#rm_group_members a {
    color: var(--SmartThemeBodyColor);
}

.draggable {
    min-width: 100px;
    min-height: 100px;
    max-height: 90vh;
    max-width: 90vw;
    width: calc((100vw - var(--sheldWidth)) /2);
    position: absolute;
    padding: 0;
    filter: drop-shadow(1px 1px 2px var(--black50a));
    z-index: 29;
    overflow: hidden;
    display: none;
    bottom: 0;
    border-radius: 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    aspect-ratio: unset;
    backdrop-filter: var(--SmartThemeBackdropFilter);
    background-color: var(--SmartThemeBlurTintColor);
    padding: 5px;
}

.zoomed_avatar {

    --maxWidth: calc(90vh * 0.666);

    --leftGapWidth: calc((100vw - var(--sheldWidth)) / 2);

    --leftPosition: max(0px, calc((var(--leftGapWidth) - var(--maxWidth)) / 2));
    padding: 0;
    border: 0;
    background-color: transparent;
    max-width: var(--maxWidth);
    left: var(--leftPosition);
    position: absolute;
    height: auto;
    max-height: 90vh !important;
    align-items: start;
}




.zoomed_avatar_container {
    width: 100%;

    max-height: 90vh;
    max-width: 90dvh;
}

.zoomed_avatar img {
    height: unset !important;
    width: 100%;
    object-fit: contain !important;
    border-radius: 10px;
}


.no-scrollbar::-webkit-scrollbar {
    display: none;
}


.no-scrollbar {
    -ms-overflow-style: none;

    scrollbar-width: none;

}

#groupMemberListPopoutClose {
    height: 15px;
    aspect-ratio: 1 / 1;
    font-size: 20px;
    opacity: 0.5;
    transition: all var(--animation-duration-2x);
}



#groupMemberListPopout {
    padding: 0;
    height: 50%;
}

#groupMemberListPopout #currentGroupMembers {
    height: 100%;
}

#groupMemberListPopout #rm_group_members {

    margin: 0;
    padding: 0;
    padding-top: 20px;

}



.timestamp {
    font-size: calc(var(--mainFontSize) * 0.7);
    font-weight: 400;
}

.lastInContext {
    border-top: 3px dotted var(--SmartThemeQuoteColor) !important;
}

.icon-svg {

    fill: currentColor;
    width: auto;
    height: 14px;
    aspect-ratio: 1;

    place-self: center;
}

.model_metadata_tap_hint {
    position: fixed;
    z-index: 10000;
    display: none;
    max-width: min(82vw, 360px);
    padding: 6px 10px;
    border-radius: 8px;
    border: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 70%, var(--SmartThemeBodyColor) 30%);
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 88%, var(--SmartThemeBodyColor) 12%);
    color: var(--SmartThemeBodyColor);
    font-size: calc(var(--mainFontSize) * 0.8);
    line-height: 1.35;
    text-align: left;
    white-space: pre-wrap;
    word-break: break-word;
    box-shadow:
        0 10px 24px rgba(0, 0, 0, 0.35),
        0 2px 6px rgba(0, 0, 0, 0.22),
        inset 0 1px 0 color-mix(in srgb, white 20%, transparent);
    pointer-events: none;
    backdrop-filter: blur(var(--SmartThemeBlurStrength)) saturate(115%);
}

.paginationjs {
    display: flex;
    align-items: center;
    flex-direction: row;
}


.paginationsjs-pages {
    margin: 0.5em 0;
    display: flex;
    justify-content: center;
    align-items: center;
}

.paginationjs-pages ul {
    list-style-type: none;
    margin: 0.25em;
    padding: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 5px;
    user-select: none;
}

.paginationjs-size-changer select {
    width: unset;
    margin: 0;
    font-size: calc(var(--mainFontSize) * 0.85);
    padding-right: 20px;
}

.paginationjs-pages ul li a {
    padding: 0.25em;
    font-family: 'StarPort Symbols';
    text-decoration: none;
    color: var(--SmartThemeBodyColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    transition: opacity var(--animation-duration-2x);
    opacity: 0.8;
    cursor: pointer;
}

.paginationjs-pages ul li a:hover {
    opacity: 1;
}

.paginationjs-pages ul li.active a {
    color: var(--SmartThemeQuoteColor);
    border-color: var(--SmartThemeQuoteColor);
    opacity: 1;
}

.paginationjs-pages ul li.disabled a {
    opacity: 0.5;
    cursor: not-allowed;
}

.paginationjs-nav {
    padding: 2px;
    font-size: calc(var(--mainFontSize) * .8);
    font-weight: bold;
    width: auto;
}

.onboarding {
    display: flex;
    flex-direction: column;
    gap: 10px;
    text-align: left;
    height: 100%;
}

.onboarding span.menu_button {
    display: inline-flex;
}

.onboarding .onboardingMigrationPanel {
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    padding: 10px;
    background: var(--black30a);
}

.onboarding .onboardingMigrationPanel h3 {
    margin: 0 0 5px 0;
}

.onboarding .onboardingMigrationSteps {
    margin-left: 20px;
}

.onboarding .onboardingMigrationActions {
    justify-content: flex-start;
    text-align: left;
}

.onboarding .onboardingMigrationActions .menu_button {
    margin: 0;
}

.onboarding .onboardingMigrationActions .menu_button span {
    writing-mode: horizontal-tb;
    white-space: nowrap;
}

.onboarding .onboardingMigrationActions .menu_button.disabled {
    opacity: 0.5;
    pointer-events: none;
}

.onboarding .onboardingMigrationStatus {
    min-height: 1.2em;
    text-align: left;
}

.onboarding>h3 {
    align-self: center;
}

#show_more_messages {
    text-align: center;
    margin: 10px auto;
    font-weight: 500;
    order: -1;
    cursor: pointer;
    padding: 0.5em 1em;
    background-color: var(--SmartThemeBlurTintColor);
    width: fit-content;
    border-radius: 10px;
    outline: 1px solid var(--SmartThemeBorderColor);
    transition: filter var(--animation-duration-2x) ease-in-out;
}

#show_more_messages:hover {
    filter: brightness(1.25);
}

.draggable img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}


@media screen and (max-width: 1000px) {
    .draggable {
        display: block;
        width: 100vw;
        height: 100vh;
        z-index: 9999;
    }
}


.regex-brackets {
    color: #FFB347;
}


.regex-special {
    color: #B0E0E6;
}


.regex-quantifier {
    color: #DDA0DD;
}


.regex-operator {
    color: #FFB6C1;
}


.regex-flags {
    color: #98FB98;
}


.regex-delimiter {
    font-weight: bold;
    color: #FF6961;
}


.regex-highlight {
    color: #FAF8F6;
}

.popup:has(.faPicker) {

    height: 70%;

    .popup-content {
        display: flex;
        flex-direction: column;
    }
}

.faPicker-container {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    ;
}

.faQuery-container {
    flex: 0 0 auto;
}

.faPicker {
    flex: 1 1 auto;
    overflow: auto;
    gap: 1em;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(3.5em, 1fr));

    .menu_button {
        aspect-ratio: 1 / 1;
        font-size: 2em;
        height: 1lh;
        line-height: 1.2;
        padding: 0.25em;
        width: unset;
        box-sizing: content-box;

        &.hidden {
            display: none;
        }
    }
}

.faPicker:not(:has(:not(.hidden)))::after {
    content: 'No icons found';
    color: var(--SmartThemeBodyColor);
    opacity: 0.7;
    width: max-content;
}

#AdvancedFormatting .autoSetHeight {
    overflow-wrap: anywhere;
}

#SystemPromptColumn summary,
#InstructSequencesColumn summary {
    font-size: 0.95em;
    cursor: pointer;
}

#SystemPromptColumn details,
#InstructSequencesColumn details:not(:last-of-type) {
    margin-bottom: 5px;
}

#user_avatar_block {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}


.model-card {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px;
    border: 1px solid #333;
    border-radius: 8px;
    background-color: #222;
    color: #fff;
    margin: 7px;
    width: calc(100% - 7px);
    box-sizing: border-box;
    transition: transform var(--animation-duration-2x) ease-in-out, background-color var(--animation-duration-2x) ease-in-out, border var(--animation-duration-2x) ease-in-out;
}

.model-card .details-container {
    text-align: right;
    line-height: 0.9;
}

.model-card:hover {
    transform: scale(1.01);
    background-color: #444;

    transition: transform var(--animation-duration-2x) ease-in-out, background-color var(--animation-duration-2x) ease-in-out;
}

.model-card.selected {
    border: 2px solid var(--okGreen70a);
    background-color: var(--okGreen70a);
}

.model-info {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.model-title {
    font-size: calc(var(--mainFontSize) * 0.95);
    font-weight: bold;
    overflow: hidden;
}

.model-details {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
    min-width: 120px;
}

.model-class,
.model-context-length,
.model-date-added {
    font-size: calc(var(--mainFontSize) * 0.75);
}

.model-class,
.model-context-length {
    margin-bottom: 5px;
}

#featherless_model_pagination_container .paginationjs-nav {
    min-width: max-content;
}

#featherless_model_card_block.grid-view {
    grid-template-columns: repeat(2, 1fr);
    display: flex;
    flex-wrap: wrap;

    justify-content: flex-start;
}


#featherless_model_card_block.grid-view .model-card {
    flex-direction: column;
    flex: 1 1 calc(50% - 30px);
}

#featherless_model_search_bar {
    width: 15ch;
    flex-grow: 0;
    align-self: center;
}

#featherless_model_sort_order {
    width: auto;
    flex-shrink: 0;
    align-self: center;
}

#featherless_model_grid_toggle {
    flex-shrink: 0;
    width: auto;
    cursor: pointer;
}

#featherless_category_selection,
#featherless_class_selection {
    display: flex;
    width: auto;
    align-self: center;
}

@media (max-width: 768px) {
    .model-card {
        flex-direction: column;
        align-items: stretch;
    }

    .model-info,
    .model-details,
    .model-date-added {
        width: 100%;
        text-align: left;
    }

    #featherless_model_search_bar {
        flex: 1;
        flex-basis: 100%;
    }

}


.alternate_grettings {
    display: grid;
    grid-template-rows: auto auto auto 1fr;
    max-height: 100%;
    overflow: hidden;
}

.alternate_greetings_list {
    overflow-y: scroll;
}

.mes_text div[data-type="assistant_note"]:has(.assistant_note_export) {
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    justify-content: space-between;
    align-items: center;
    gap: 5px;
}

.mes_text div[data-type="assistant_note"]:has(.assistant_note_export)>.assistant_note_title {
    flex: 1;
    text-align: left;
}

.oneline-dropdown label {
    margin-top: 3px;
    margin-bottom: 5px;
    flex-grow: 1;
    text-align: left;
}

.oneline-dropdown select {
    min-width: fit-content;
    width: 40%;
}

.multiline {
    white-space: pre-wrap;
}

.info-block {
    padding: 10px 1em;
    margin: 1em 0;
    border-radius: 10px;
    border-left: 5px solid;
    background-color: var(--SmartThemeBlurTintColor);
    color: var(--SmartThemeBodyColor);
    backdrop-filter: var(--SmartThemeBackdropFilter);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);
}

.info-block.hint {
    border-color: var(--info-color, #7fb3e8);
    background-color: rgba(163, 201, 241, 0.2);
}

.info-block.info {
    border-color: var(--default-color, #e8e07f);
    background-color: rgba(255, 255, 224, 0.2);
}

.info-block.warning {
    border-color: var(--warning-color, #e8a97f);
    background-color: rgba(241, 198, 163, 0.2);

    font-weight: unset;
}

.info-block.error {
    border-color: var(--error-color, #e87f7f);
    background-color: rgba(241, 163, 163, 0.2);
}

.nanogpt_info_btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.8em;
    min-height: 1.8em;
    margin-left: 0.15em;
    vertical-align: middle;
}

.nanogpt-credits-popup {
    display: grid;
    gap: 0.25em 1em;
    grid-template-columns: max-content minmax(0, 1fr);
    text-align: left;
}

.nanogpt-credits-popup h3 {
    grid-column: 1 / -1;
    margin: 0 0 0.25em;
}

.nanogpt-credits-popup div:nth-of-type(odd) {
    opacity: 0.8;
    white-space: nowrap;
}

.nanogpt-credits-popup div:nth-of-type(even) {
    font-weight: 600;
    overflow-wrap: anywhere;
}

@media (prefers-contrast: more) {
    :root {
        --interactable-outline-color: CanvasText;
        --interactable-outline-color-faint: CanvasText;
    }

    .interactable:focus-visible,
    select:focus-visible,
    input:focus-visible,
    textarea:focus-visible {
        outline-width: 2px;
    }

    .mes {
        border: 2px solid var(--SmartThemeBorderColor);
    }

    .menu_button,
    .popup {
        border-width: 2px;
    }
}


#announcement-banner-host {
    width: var(--sheldWidth);
    margin: 0 auto;
}
.announcement-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 10px;
    margin: 4px 0;
    background: var(--SmartThemeBlurTintColor, rgba(255, 165, 0, 0.15));
    border-left: 4px solid var(--warning, #ffae42);
    border-radius: 4px;
}
.announcement-banner-title {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.announcement-level-info { color: var(--SmartThemeBodyColor, inherit); }
.announcement-level-warning .announcement-level-icon { color: #ffae42; }
.announcement-level-critical .announcement-level-icon { color: #ff5252; }
.announcement-item {
    padding: 10px 0;
    border-bottom: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.1));
}
.announcement-item:last-child { border-bottom: none; }
.announcement-level-tag {
    margin-left: auto;
    opacity: 0.7;
    text-transform: uppercase;
    font-size: 0.75em;
}
#announcement-bell-badge.hidden { display: none; }
#announcement-bell-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    background: #ff5252;
    color: white;
    border-radius: 10px;
    padding: 0 5px;
    font-size: 10px;
    line-height: 14px;
    min-width: 14px;
    text-align: center;
    pointer-events: none;
}
#announcement-bell-button {
    display: none;
    position: relative;
}
#announcement-bell-button.is-active {
    display: inline-flex;
}
.announcement-inbox-row {
    padding: 8px 6px;
    border-bottom: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.1));
    cursor: pointer;
}
.announcement-inbox-row.is-unread strong { font-weight: 700; }
.announcement-inbox-row.is-unread::before {
    content: '';
    display: inline-block;
    width: 6px;
    height: 6px;
    background: #ff5252;
    border-radius: 50%;
    margin-right: 6px;
    vertical-align: middle;
}
.announcement-inbox-body {
    padding: 8px 12px 8px 24px;
    opacity: 0.9;
}
.announcement-inbox-time {
    opacity: 0.6;
    margin-left: 8px;
}
.announcement-inbox-empty {
    padding: 24px;
    text-align: center;
    opacity: 0.7;
}


.cms-dialog { display: flex; flex-direction: column; gap: 8px; min-width: 480px; max-width: 720px; }
.cms-dialog h3 { margin: 0 0 4px 0; }
.cms-dialog .cms-field { display: flex; align-items: center; gap: 8px; }
.cms-dialog .cms-field label { min-width: 96px; }
.cms-dialog .cms-target-name { flex: 1 1 auto; }
.cms-dialog .cms-segments-list { display: flex; flex-direction: column; gap: 4px; max-height: 50vh; overflow-y: auto; padding: 4px; border: 1px solid var(--SmartThemeBorderColor); border-radius: 6px; }
.cms-dialog .cms-segment-row { display: flex; flex-direction: column; gap: 2px; padding: 4px 6px; background-color: var(--SmartThemeBlurTintColor); border-radius: 4px; }
.cms-dialog .cms-segment-row-main { display: grid; grid-template-columns: 16px 22px 100px 1fr auto 28px; align-items: center; gap: 6px; }
.cms-dialog .cms-segment-row-trim { display: flex; gap: 6px; align-items: center; padding-left: 44px; padding-top: 2px; font-size: 0.85em; }
.cms-dialog .cms-range-from, .cms-dialog .cms-range-to { width: 60px; }
.cms-dialog .cms-range-track { display: flex; gap: 1px; min-height: 12px; align-items: stretch; padding: 1px; background-color: var(--black30a); border-radius: 2px; }
.cms-dialog .cms-track-cell { flex: 1 1 auto; min-width: 4px; }
.cms-dialog .cms-track-cell.included { background-color: var(--SmartThemeQuoteColor); }
.cms-dialog .cms-track-cell.excluded { background-color: transparent; border: 1px dashed var(--SmartThemeBorderColor); }
.cms-dialog .cms-drag-handle { cursor: grab; user-select: none; opacity: 0.6; text-align: center; }
.cms-dialog .cms-drag-handle:hover { opacity: 1; }
.cms-dialog .cms-segment-order { font-weight: bold; opacity: 0.7; text-align: right; }
.cms-dialog .cms-segment-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cms-dialog .cms-segment-count { font-family: monospace; font-size: 0.85em; opacity: 0.7; }
.cms-dialog .cms-remove { width: 24px; height: 24px; padding: 0; line-height: 1; }
.cms-dialog .cms-footer-bar { display: flex; justify-content: space-between; align-items: center; padding-top: 4px; }
.cms-dialog .cms-total { font-size: 0.9em; opacity: 0.85; }
.cms-dialog .cms-notice { padding: 6px 8px; background-color: var(--black30a); border-left: 3px solid var(--SmartThemeQuoteColor); border-radius: 4px; font-size: 0.9em; display: flex; gap: 6px; align-items: flex-start; }
.cms-dialog .cms-notice-icon { flex: 0 0 auto; opacity: 0.85; }
.popup-button-ok.cms-disabled { opacity: 0.4; pointer-events: none; cursor: not-allowed; }
.cms-picker { display: flex; flex-direction: column; gap: 6px; max-height: 50vh; overflow-y: auto; }
.cms-picker h4 { margin: 0 0 4px 0; }
.cms-picker .cms-pick-row { display: flex; align-items: center; gap: 8px; padding: 4px 8px; cursor: pointer; border-radius: 4px; }
.cms-picker .cms-pick-row:hover { background-color: var(--black30a); }
.cms-picker .cms-pick-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1 1 auto; }
.cms-picker .cms-pick-count { font-family: monospace; font-size: 0.85em; opacity: 0.6; flex: 0 0 auto; }
.cms-dialog-split .cms-source-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 60%; }
.cms-dialog-split .cms-split-track-wrap { position: relative; padding: 16px 0 28px; }
.cms-dialog-split .cms-split-track { display: flex; gap: 1px; min-height: 12px; padding: 1px; background-color: var(--black30a); border-radius: 2px; }
.cms-dialog-split .cms-split-track .cms-track-cell { flex: 1 1 auto; min-width: 4px; background-color: var(--SmartThemeQuoteColor); }
.cms-dialog-split .cms-split-points-row { position: relative; height: 32px; margin-top: 4px; }
.cms-dialog-split .cms-split-point-cell { position: absolute; top: 0; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 2px; }
.cms-dialog-split .cms-split-point-input { width: 56px; text-align: center; }
.cms-dialog-split .cms-remove-point { width: 20px; height: 20px; padding: 0; line-height: 1; }
.cms-dialog-split .cms-split-segments-list { display: flex; flex-direction: column; gap: 4px; max-height: 30vh; overflow-y: auto; padding: 4px; border: 1px solid var(--SmartThemeBorderColor); border-radius: 6px; }
.cms-dialog-split .cms-split-segment-row { display: grid; grid-template-columns: 22px 1fr auto; align-items: center; gap: 6px; padding: 4px 6px; background-color: var(--SmartThemeBlurTintColor); border-radius: 4px; }
.cms-dialog-split .cms-split-segment-name { width: 100%; }
.luker-no-android .luker-android-only { display: none !important; }


.debug-menu { position: relative; display: inline-flex; }
.debug-menu-list {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    z-index: 3000;
    display: block;
    min-width: 220px;
    max-width: calc(100vw - 16px);
    box-sizing: border-box;
    padding: 4px 0;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 6px;
    background-color: var(--SmartThemeBlurTintColor);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
}
.debug-menu-list.debug-menu-list--align-right { left: auto; right: 0; }
.debug-menu-list[hidden] { display: none; }
.debug-menu-item {
    display: block;
    padding: 6px 14px;
    cursor: pointer;
    white-space: nowrap;
}
@media (max-width: 720px) {
    .debug-menu-list { min-width: min(220px, calc(100vw - 16px)); }
    .debug-menu-item { white-space: normal; overflow-wrap: anywhere; }
}
.debug-menu-item:hover { background-color: var(--white30a); }
.debug-menu-item[hidden] { display: none; }
.debug-menu-toggle::before { content: '\\2713'; display: inline-block; width: 1.1em; visibility: hidden; }
.debug-menu-toggle[aria-checked="true"]::before { visibility: visible; }


.luker-native-client .luker-web-only,
.luker-no-self-profiler .luker-web-only { display: none !important; }


#debug-recording-indicator {
    position: fixed;
    right: 12px;
    bottom: 12px;
    z-index: 3001;
    padding: 4px 10px;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 999px;
    background-color: var(--SmartThemeBlurTintColor);
    color: var(--SmartThemeBodyColor);
    font-size: calc(var(--mainFontSize) * 0.85);
    pointer-events: none;
}


:root {
    --luker-logo-url: ;
}

html[data-theme-luminance="light"] {
    --luker-logo-url: ;
}

html[data-theme-luminance="light"] .welcomePanel .welcomeHeaderLogo,
html[data-theme-luminance="light"] .avatar img[src="img/logo.png"],
html[data-theme-luminance="light"] .avatar img[src="/img/logo.png"] {
    filter: invert(1);
}

/* css/backgrounds.css */
#bg1 {
    background-repeat: no-repeat;
    background-attachment: fixed;
    background-size: cover;
    position: absolute;
    width: 100%;
    height: 100%;
    transition: background-image var(--animation-duration-3x) ease-in-out;
    z-index: -1;
}


#background_fitting {
    max-width: 8em;
}


#bg1.cover {
    background-size: cover;
    background-position: center;
}


#bg1.contain {
    background-size: contain;
    background-position: center;
    background-repeat: no-repeat;
}


#bg1.stretch {
    background-size: 100% 100%;
}


#bg1.center {
    background-size: auto;
    background-position: center;
    background-repeat: no-repeat;
}


.drawer-content.openDrawer.bg-drawer-layout {
    display: flex;
}

.bg-drawer-layout {
    flex-direction: column;
    padding: 0;
}

#bg-header-fixed {
    flex-shrink: 0;
    padding: 5px;
    background-color: var(--SmartThemeBlurTintColor);
    border-bottom: 1px solid var(--SmartThemeBorderColor);
    width: 100%;
}

.bg-header-row-1,
.bg-header-row-2 {
    display: flex;
    gap: 5px;
    width: 100%;
    align-items: baseline;
}


.heading-container-with-controls {
    position: relative;
}

.heading-container-with-controls .heading-text {
    margin: 10px 0;
}

.heading-container-with-controls .heading-controls {
    position: absolute;
    right: 5px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    gap: 5px;
}

#bg_menu_content,
#bg_custom_content {
    display: grid;
    gap: 5px;
    width: 100%;
    grid-template-columns: repeat(var(--bg-thumb-columns, 5), 1fr);
}

#bg-filter {
    font-size: calc(var(--mainFontSize) * 0.95);
}

#bg-sort {
    width: auto;
    max-width: 6em;
    flex-shrink: 0;
}


.bg_example:hover .BGSampleTitle {
    opacity: 1;
}

.bg_example .mobile-only-menu-toggle,
.bg_folder_tile .mobile-only-menu-toggle {
    display: none;
}

.bg_example {
    cursor: pointer;
    box-shadow: 0 0 7px var(--black50a);
    position: relative;
    overflow: hidden;
    border-radius: 8px;
    border: 0px solid transparent;
    outline: 2px solid var(--SmartThemeBorderColor);
    outline-offset: -1px;

    height: auto;
    aspect-ratio: 16 / 9;
}

.bg_example:focus-visible {
    outline-offset: inherit;
    outline-color: var(--interactable-outline-color);
}

.bg_example.locked-background {
    outline: 2px solid var(--golden);
    outline-offset: 0;
}

.bg_example.locked-background::after,
.bg_example.selected-background::before,
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {
    font-family: 'StarPort Symbols';
    font-weight: 900;
    position: absolute;
    z-index: 4;
    filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.8));
    pointer-events: none;
}

.bg_example.selected-background::before,
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {
    content: '\\f00c';
    top: 5px;
    color: var(--white100);
    font-size: calc(var(--mainFontSize) * 0.9);
}

.bg_example.locked-background::after {
    content: '\\f023';
    bottom: 5px;
    right: 5px;
    color: var(--golden);
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.8));
    font-size: calc(var(--mainFontSize) * 0.8);
}

.bg_example:not(.locked-background) .jg-unlock,
.bg_example.locked-background .jg-lock {
    display: none;
}

.bg_example.selected-background {
    outline: 2px solid white;
    outline-offset: 0;
}

.bg_example.selected-background::before {
    left: 5px;
}

#bg_selection_mode_button.active {
    color: var(--golden);
}

#bg_group_select_count {
    font-weight: 700;
}

#Backgrounds.bg-selection-mode #bg_menu_content .bg_example .jg-menu {
    display: none;
}

#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected {
    outline: 2px solid var(--interactable-outline-color);
    outline-offset: 0;
}

#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {
    right: 5px;
}

.bg_example .jg-menu {
    display: flex;
    position: absolute;
    top: 2px;
    right: 2px;
    background-color: rgba(0, 0, 0, 0.5);
    border-radius: 5px;
    padding: 3px 3px;
    z-index: 3;
    backdrop-filter: blur(4px);
    border: 1px solid var(--SmartThemeBorderColor);
    justify-items: center;
    align-items: center;

    opacity: 0;
    visibility: hidden;
    transform: scale(0.9);
    transform-origin: center;
    transition: opacity var(--animation-duration) ease-out, visibility var(--animation-duration) ease-out, transform var(--animation-duration) ease-out;
}

.bg_example:hover .jg-menu,
.bg_example:focus-within .jg-menu {
    opacity: 1;
    visibility: visible;
    transform: scale(1);
}

.bg_example .jg-button {
    display: flex;
    width: 24px;
    height: 24px;
    align-items: center;
    justify-content: center;
    color: white;
    padding: 5px;
    font-size: 1.1em;
    border-radius: 5px;
    transition: background-color var(--animation-duration) ease;
}

.bg_example .jg-button:hover {
    background-color: rgba(255, 255, 255, 0.2);
}


#bg-scroll-top {
    position: absolute;
    bottom: 20px;
    right: 20px;
    width: 42px;
    height: 42px;
    background: var(--SmartThemeBlurTintColor);
    color: var(--SmartThemeBodyColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 50%;
    cursor: pointer;
    z-index: 10;
    font-size: 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity var(--animation-duration) ease;
    pointer-events: none;
}

#bg-scroll-top.visible {
    opacity: 1;
    pointer-events: auto;
}

#bg-scroll-top:hover {
    filter: brightness(150%);
    outline: 1px solid var(--interactable-outline-color);
}

#bg-scroll-top .fa-solid {
    margin: 0;
    padding: 0;
    line-height: 1;
}

.thumbnail-clipper {
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    overflow: hidden;
    border-radius: inherit;
    background-size: cover;
    background-position: center;
}

.bg_example:not([custom="true"]) .jg-copy,
.bg_example[custom="true"] .jg-edit {
    display: none;
}


.bg_example .BGSampleTitle {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
    color: var(--SmartThemeBodyColor);
    font-size: 0.9em;
    font-weight: 600;
    padding: 0px 6px 2px;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 0;
    transition: opacity var(--animation-duration) ease-in-out;
    pointer-events: none;
    border-radius: 0 0 8px 8px;
}

.bg_example:hover .BGSampleTitle,
.bg_example:focus-within .BGSampleTitle {
    opacity: 1;
}

#bg_tabs {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    height: 100%;
    overflow-y: hidden;
    gap: 5px;
}

#bg_tabs .bg_tabs_list {
    display: flex;
    flex-direction: row;
    gap: 5px;
    background: none;
    border: none;
    margin: 5px 0;
    padding: 0;
    padding-right: 4em;
    position: relative;
}

#bg_tabs .bg_tabs_list .bg_tab_button {
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    min-width: 8em;
    list-style: none;
    color: var(--SmartThemeBodyColor);
    background-color: var(--SmartThemeBlurTintColor);
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 5px;
    padding: 0;
    cursor: pointer;
    font-weight: 600;
    margin: 0 !important;
    filter: none;
    opacity: 0.8;
    transition: opacity var(--animation-duration-2x);
}

#bg_tabs .bg_tabs_list .bg_tab_button:hover {
    opacity: 1;
}

#bg_tabs .bg_tabs_list .bg_tab_button.ui-tabs-active {
    background-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 33%, var(--SmartThemeBlurTintColor) 66%);
}

#bg_tabs.ui-widget-content {
    border: none !important;
}

#bg_tabs .bg_tabs_list::before,
#bg_tabs .bg_tabs_list::after {
    display: none;
}

#bg_tabs .bg_tabs_list .bg_tab_button a {
    width: 100%;
    height: 100%;
    padding: 3px 5px;
    cursor: pointer;
    color: var(--SmartThemeBodyColor);
}

#bg_tabs .bg_tab_panel {
    flex-grow: 1;
    height: 100%;
    overflow-y: auto;
    padding: 10px;
}

#bg_custom_content:not(:empty)~#bg_chat_hint {
    display: none;
}

.bg_folder_grid.bg_list {
    display: grid;
    gap: 5px;
    width: 100%;
    grid-template-columns: repeat(calc(var(--bg-thumb-columns, 5) + 2), 1fr);
    margin-bottom: 10px;
}

.bg_folder_grid:empty {
    display: none;
}

.bg_folder_tile {
    cursor: pointer;
    position: relative;
    overflow: hidden;
    border-radius: 8px;
    height: auto;
    aspect-ratio: 1 / 1;
    outline: 2px solid var(--SmartThemeBorderColor);
    outline-offset: -1px;
    box-shadow: 0 0 7px var(--black50a);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: var(--SmartThemeBlurTintColor);
    transition: filter var(--animation-duration) ease;
}

.bg_folder_tile:hover {
    filter: brightness(1.1);
}

.bg_folder_tile_cover {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-size: cover;
    background-position: center;
    border-radius: inherit;
}

.bg_folder_tile_overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.85));
    color: var(--SmartThemeBodyColor);
    padding: 6px 8px 4px;
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 0.85em;
    font-weight: 600;
    pointer-events: none;
    border-radius: 0 0 8px 8px;
}

.bg_folder_tile_overlay i {
    font-size: 0.9em;
    opacity: 0.8;
}

.bg_folder_tile_name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}


.bg_folder_tile .bg_folder_tile_menu {
    display: flex;
    position: absolute;
    top: 2px;
    right: 2px;
    background-color: rgba(0, 0, 0, 0.5);
    border-radius: 5px;
    padding: 3px;
    z-index: 3;
    backdrop-filter: blur(4px);
    border: 1px solid var(--SmartThemeBorderColor);
    align-items: center;

    opacity: 0;
    visibility: hidden;
    transform: scale(0.9);
    transform-origin: center;
    transition: opacity var(--animation-duration) ease-out, visibility var(--animation-duration) ease-out, transform var(--animation-duration) ease-out;
}

.bg_folder_tile:hover .bg_folder_tile_menu,
.bg_folder_tile:focus-within .bg_folder_tile_menu {
    opacity: 1;
    visibility: visible;
    transform: scale(1);
}

.bg_folder_tile .jg-button {
    display: flex;
    width: 24px;
    height: 24px;
    align-items: center;
    justify-content: center;
    color: white;
    padding: 5px;
    font-size: 1.1em;
    border-radius: 5px;
    transition: background-color var(--animation-duration) ease;
}

.bg_folder_tile .jg-button:hover {
    background-color: rgba(255, 255, 255, 0.2);
}


.bg_new_folder_tile {
    border: 2px dashed var(--SmartThemeBorderColor);
    outline: none;
    color: var(--SmartThemeBodyColor);
    opacity: 0.6;
    gap: 6px;
    font-size: 0.85em;
    font-weight: 600;
}

.bg_new_folder_tile:hover {
    opacity: 1;
    transform: scale(1.03);
}


.bg_folder_breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 0;
    margin-bottom: 5px;
}

.bg_current_folder_name {
    font-weight: 600;
    font-size: 1em;
    color: var(--SmartThemeBodyColor);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

#Backgrounds:not(.in-folder-view) .jg-set-cover {
    display: none !important;
}

#Backgrounds.in-folder-view .jg-set-cover {
    display: flex !important;
}


.bg_example[custom="true"] .jg-folder,
.bg_example[custom="true"] .jg-set-cover {
    display: none !important;
}

/* css/tags.css */
#bulk_tags_div,
#tags_div {
    min-width: 0;
}

.tag_controls {
    display: flex;
    flex-direction: row;
    gap: 5px;
    align-items: center;
}

.tag_view_item {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 6px;
    margin-bottom: 5px;
}

.tag_view_name {
    text-align: left;
}

.tag_view_counter {
    text-align: right;
    flex: 1;
}

.tag_view_color_picker {
    position: relative;
}

.tag_view_color_picker .link_icon {
    position: absolute;
    top: 50%;
    right: 0px;
    opacity: 0.5;
}

.tag_delete {
    padding: 2px 4px;
    color: var(--SmartThemeBodyColor) !important;
}

.tag {
    border-radius: 5px;
    border-style: solid;
    border-width: 1px;
    box-sizing: border-box;
    color: var(--SmartThemeBodyColor);
    background-color: var(--black30a);
    border-color: var(--white50a);
    padding: 0.1rem 0.2rem;
    font-size: calc(var(--mainFontSize) - 5%);
    display: flex;
    flex-direction: row;
    align-items: center;
    position: relative;
    gap: 10px;
    width: fit-content;
    min-width: 0;
    text-shadow: none !important;
}

.rm_tag_filter .tag:not(.actionable) {
    display: none;
}

.tag.tag-absent {
    text-decoration: line-through;
}

.tag.actionable {
    border-radius: 50%;
    aspect-ratio: 1 / 1;
    min-height: calc(var(--mainFontSize) * 2);
    min-width: calc(var(--mainFontSize) * 2);
    font-size: calc(var(--mainFontSize) * 1);
    padding: 0;
    display: flex;
    justify-content: center;
    align-items: center;
}

.tag.actionable.clearAllFilters {
    border: 0;
    background: none;
}

.tag.placeholder-expander {
    cursor: alias;
    border: 0;
}

.tagListHint {
    align-self: center;
    display: flex;
    margin-right: 10px;
}

.tag_remove {
    cursor: pointer;
}

.tags {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 0.2rem;
    align-items: flex-end;
}

#bulkTagsList,
#tagList.tags {
    margin: 5px 0;
}

#bulkTagsList,
#tagList .tag,
#groupTagList .tag {
    opacity: 0.6;
}

#tagList .tag:has(.tag_remove:hover) {
    opacity: 1;
}

#tagList .tag:has(.tag_remove:hover) .tag_name {
    opacity: 0.6;
}

.tags.tags_inline {
    opacity: 0.6;
    column-gap: 0.2rem;
    row-gap: 0.2rem;
    justify-content: flex-start;
    max-height: 66%;
    overflow: hidden;
    flex-basis: 100%;
}

.tag_name {
    text-overflow: ellipsis;
    overflow: hidden;
    text-align: left;
    white-space: nowrap;
    text-shadow: none !important;
}

.tags_inline .tag {
    font-size: calc(var(--mainFontSize) - 15%);
    padding: 0 0.15rem;
}

.rm_tag_controls {
    display: flex;
    column-gap: 10px;
    row-gap: 5px;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: flex-start;
    margin-top: 5px;
    max-height: 40dvh;
    overflow-y: auto;
}

.rm_tag_filter .tag {
    cursor: pointer;
    opacity: 0.6;
    filter: brightness(0.8);
}

.rm_tag_filter .tag.actionable {
    transition: opacity var(--animation-duration-2x);
}

.rm_tag_filter .tag:hover {
    opacity: 1;
    filter: brightness(1);
}

.tags_view {
    margin: 0;
    aspect-ratio: 1 / 1;
}

.tag.selected {
    opacity: 1 !important;
    filter: none !important;
}

.tag.excluded {
    opacity: 1 !important;
    filter: saturate(0.4) !important;
    border: 1px solid red;
}

.tag.excluded::after {
    position: absolute;
    height: calc(var(--mainFontSize)*1.5);
    left: 0;
    right: 0;
    content: "\\d7";
    pointer-events: none;
    font-size: calc(var(--mainFontSize) *3);
    color: red;
    line-height: calc(var(--mainFontSize)*1.3);
    text-align: center;
    text-shadow: 1px 1px 0px black,
        -1px -1px 0px black,
        -1px 1px 0px black,
        1px -1px 0px black;
    opacity: 1;
}

.tag_as_folder.right_menu_button {
    filter: brightness(75%) saturate(0.6);
    margin-right: 5px;
}

.tag_as_folder.right_menu_button:hover,
.tag_as_folder.right_menu_button.flash {
    filter: brightness(150%) saturate(0.6);
}

.tag_as_folder.right_menu_button.no_folder {
    filter: brightness(25%) saturate(0.25);
}

.tag_as_folder.right_menu_button .tag_folder_indicator {
    position: absolute;
    top: calc(var(--mainFontSize) * -0.5);
    right: calc(var(--mainFontSize) * -0.5);
    font-size: calc(var(--mainFontSize) * 1);
    line-height: calc(var(--mainFontSize) * 1.3);
    text-align: center;
    text-shadow: 1px 1px 0px black,
        -1px -1px 0px black,
        -1px 1px 0px black,
        1px -1px 0px black;
    opacity: 1;
}

.tag.indicator::after {
    position: absolute;
    top: calc(var(--mainFontSize) * -0.5);
    right: -2px;
    content: "\\25CF";
    font-size: calc(var(--mainFontSize) * 1);
    color: var(--SmartThemeBodyColor);
    line-height: calc(var(--mainFontSize) * 1.3);
    text-align: center;
    text-shadow: 1px 1px 0px black,
        -1px -1px 0px black,
        -1px 1px 0px black,
        1px -1px 0px black;
    opacity: 1;
}

.rm_tag_bogus_drilldown {
    height: calc(var(--mainFontSize)* 2 - 2);
}

.rm_tag_bogus_drilldown .tag:not(:first-child) {
    position: relative;
    margin-left: 1em;
}

.rm_tag_bogus_drilldown .tag:not(:first-child)::before {
    font-family: 'StarPort Symbols';
    content: "\\f054";
    position: absolute;
    left: -1em;
    top: auto;
    color: var(--SmartThemeBodyColor);
    text-shadow: 1px 1px 0px black,
        -1px -1px 0px black,
        -1px 1px 0px black,
        1px -1px 0px black;
    opacity: 1;
}

.bogus_folder_select_back .avatar {
    display: none !important;
}

.bogus_folder_select_back .bogus_folder_back_placeholder {
    min-height: calc(var(--mainFontSize)*2);
    width: var(--avatar-base-width);
    justify-content: center;
}

/* css/promptmanager.css */
#completion_prompt_manager .caution {
    color: var(--fullred);
}


#completion_prompt_manager #completion_prompt_manager_list {
    display: flex;
    flex-direction: column;
    min-height: 200px;
    gap: 1px;
    background: color-mix(in srgb, var(--SmartThemeBorderColor) 30%, transparent);
    border-radius: 8px;
    overflow: hidden;
}


#completion_prompt_manager .completion_prompt_manager_list_separator hr {
    grid-column-start: 1;
    grid-column-end: 4;
    width: 100%;
    margin: 0;
    background: color-mix(in srgb, var(--SmartThemeBorderColor) 50%, transparent);
    min-height: 1px;
    border: none;
}


#completion_prompt_manager #completion_prompt_manager_list li {
    display: grid;
    grid-template-columns: minmax(0, 4fr) auto 32px;
    margin-bottom: 0;
    width: 100%;
}


#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid {
    color: color-mix(in srgb, var(--SmartThemeBodyColor) 50%, transparent);
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid[data-role] {
    vertical-align: unset;
    margin-left: 0;
}


#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_invisible {
    display: none;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_visible {
    display: grid;
}


#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_list_head .prompt_manager_prompt_tokens,
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_tokens {
    font-size: calc(var(--mainFontSize) * 0.85);
    text-align: right;
    opacity: 0.7;
    font-variant-numeric: tabular-nums;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .prompt_manager_prompt_controls {
    text-align: right;
}


#completion_prompt_manager .completion_prompt_manager_list_head {
    padding: 0.45em 0.65em 0.35em;
    font-size: calc(var(--mainFontSize) * 0.82);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    opacity: 0.6;
    font-weight: 600;
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 90%, transparent);
}


#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt {
    align-items: stretch;
    border: none;
    border-left: 3px solid transparent;
    grid-template-columns: minmax(0, 1fr) auto 3em;
    grid-template-rows: auto auto;
    padding: 0.5em 0.65em;
    column-gap: 0.4em;
    row-gap: 0.4em;
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 95%, transparent);
    transition: background-color var(--animation-duration-2x), border-color var(--animation-duration-2x);
    contain: layout style;
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:hover {
    background: color-mix(in srgb, var(--SmartThemeBodyColor) 6%, var(--SmartThemeBlurTintColor));
}


#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 0.25em;
    font-size: calc(var(--mainFontSize) * 1.1);
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    height: 1.2em;
    width: 1.2em;
}


#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-detach-action,
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-edit-action,
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-plugin-extra-action {
    cursor: pointer;
    transition: opacity var(--animation-duration-2x) ease-in-out;
    opacity: 0.4;
}


@media (hover: hover) and (pointer: fine) {
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-detach-action,
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-edit-action,
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-plugin-extra-action {
        opacity: 0;
    }

    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:hover .prompt_manager_prompt_controls > span.prompt-manager-detach-action,
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:hover .prompt_manager_prompt_controls > span.prompt-manager-edit-action,
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:hover .prompt_manager_prompt_controls > span.prompt-manager-plugin-extra-action {
        opacity: 0.5;
    }

    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span[class*='prompt-manager-']:hover {
        opacity: 1;
    }
}


#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-toggle-action {
    cursor: pointer;
    transition: opacity var(--animation-duration-2x) ease-in-out, color var(--animation-duration-2x);
    opacity: 0.6;
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-toggle-action:hover {
    opacity: 1;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_edit,
#completion_prompt_manager_popup #completion_prompt_manager_popup_chathistory_edit,
#completion_prompt_manager_popup #completion_prompt_manager_popup_dialogueexamples_edit,
#completion_prompt_manager_popup #completion_prompt_manager_popup_inspect {
    display: none;
    padding: 0.5em;
    height: 100%;
    display: flex;
    flex-direction: column;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry {
    padding: 0.5em;
    flex: 1;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.completion_prompt_manager_popup_entry_form .select2-container {
    margin: 5px 0;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_control:has(#completion_prompt_manager_popup_entry_form_prompt) {
    flex: 1;
    display: flex;
    flex-direction: column;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_prompt {
    flex: 1;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_inspect .completion_prompt_manager_popup_entry {
    padding: 0.5em;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_inspect_list {
    margin-top: 1em;
}

#completion_prompt_manager_popup .completion_prompt_manager_prompt {
    margin: 1em 0;
    padding: 0.5em;
    border: 1px solid var(--SmartThemeBorderColor);
}

#completion_prompt_manager_popup .completion_prompt_manager_prompt.completion_prompt_manager_search_hit {
    border-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 60%, var(--SmartThemeBorderColor));
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--SmartThemeQuoteColor) 25%, transparent);
}

#completion_prompt_manager_popup .prompt-manager-search-hit-badge {
    display: inline-block;
    margin-left: 0.5em;
    padding: 0.1em 0.45em;
    border-radius: 999px;
    font-size: 0.8em;
    line-height: 1.4;
    color: var(--SmartThemeBodyColor);
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 18%, transparent);
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_close_button {
    font-size: 1em;
    padding: 0.5em;
}

.completion_prompt_manager_popup_entry_form_control {
    margin-top: 1em;
}

#prompt-manager-reset-character,
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_reset {
    color: rgb(220 173 16);
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_close,
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_reset,
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_save {
    font-size: 1.25em;
    padding: 0.5em;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_row {
    align-items: flex-start;
    flex-wrap: wrap;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_row > .completion_prompt_manager_popup_entry_form_control {
    flex: 1 1 12rem;
    min-width: 12rem;
}

#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_name {
    field-sizing: content;
    min-height: 4.5em;
    overflow-y: hidden;
    resize: vertical;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_control #completion_prompt_manager_popup_entry_form_prompt {
    min-height: 200px;
}

#completion_prompt_manager_popup .completion_prompt_manager_popup_entry .completion_prompt_manager_popup_entry_form_footer {
    display: flex;
    justify-content: space-between;
    margin-top: 1em;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_draggable {
    cursor: auto;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name {
    align-items: start;
    column-gap: 0.35em;
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: auto minmax(0, 1fr);
    line-height: 1.35;
    min-width: 0;
    padding-right: 0;
    row-gap: 0.15em;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-leading {
    align-items: center;
    align-self: center;
    display: inline-flex;
    justify-content: center;
    min-height: 1.35em;
    min-width: 1.25em;
    padding-top: 0;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-leading-placeholder {
    opacity: 0;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-body {
    align-items: start;
    column-gap: 0.35em;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    min-width: 0;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-text {
    display: block;
    grid-column: 1;
    min-width: 0;
    overflow-wrap: anywhere;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-meta {
    align-self: center;
    align-items: center;
    column-gap: 0.35em;
    display: flex;
    flex-wrap: wrap;
    grid-column: 2;
    justify-content: flex-end;
    justify-self: end;
    min-width: 0;
    row-gap: 0.15em;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-inspect-action {
    color: var(--SmartThemeBodyColor);
    cursor: pointer;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-inspect-action:hover {
    text-decoration: underline;
}

#completion_prompt_manager #completion_prompt_manager_list .prompt-manager-actions-cell {
    align-self: center;
    grid-column: 2;
    justify-self: end;
}

#completion_prompt_manager #completion_prompt_manager_list .prompt-manager-tokens-cell {
    align-self: center;
    grid-column: 3;
    justify-self: end;
}


#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-plugin-extra-badge {
    margin-left: 0;
    padding: 0.05em 0.35em;
    border-radius: 999px;
    border: 1px solid var(--white20a);
    color: var(--SmartThemeQuoteColor);
    font-size: 0.72em;
    text-transform: uppercase;
}


#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_disabled .completion_prompt_manager_prompt_name,
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_disabled .completion_prompt_manager_prompt_name .prompt-manager-inspect-action {
    color: color-mix(in srgb, var(--SmartThemeBodyColor) 35%, transparent);
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt:not(.completion_prompt_manager_prompt_disabled) .prompt-manager-toggle-action {
    color: var(--SmartThemeQuoteColor);
}


#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt.completion_prompt_manager_prompt_disabled {
    border: none;
    border-left: 3px solid color-mix(in srgb, var(--SmartThemeBorderColor) 60%, transparent);
    opacity: 0.65;
}


#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt:not(.completion_prompt_manager_prompt_disabled) {
    border-left-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 50%, transparent);
}

#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .mes_edit {
    margin-left: 0.5em;
}


#completion_prompt_manager .completion_prompt_manager_error {
    padding: 0.75em 1em;
    border: 1px solid var(--fullred);
    border-left: 3px solid var(--fullred);
    border-radius: 6px;
    margin-top: 0.75em;
    margin-bottom: 0.5em;
    background: color-mix(in srgb, var(--fullred) 8%, var(--SmartThemeBlurTintColor));
    font-size: calc(var(--mainFontSize) * 0.9);
}


#completion_prompt_manager .completion_prompt_manager_header {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    color: color-mix(in srgb, var(--SmartThemeBodyColor) 60%, transparent);
    margin-top: 0.5em;
    margin-bottom: 0.35em;
    padding: 0 0.25em;
    width: 100%;
    font-size: calc(var(--mainFontSize) * 0.9);
}

#completion_prompt_manager .completion_prompt_manager_header div {
    margin-top: 0;
    width: fit-content;
    font-variant-numeric: tabular-nums;
}

#completion_prompt_manager .completion_prompt_manager_header_advanced {
    display: flex;
    align-items: center;
    margin-right: 0.25em;
    font-weight: 600;
}

#completion_prompt_manager .completion_prompt_manager_header_advanced span {
    flex-direction: column;
    justify-content: center;
    margin-left: 0.25em;
    transition: var(--animation-duration-2x) ease-in-out;
}

#completion_prompt_manager .completion_prompt_manager_header_advanced span.fa-solid {
    display: inherit;
}


#completion_prompt_manager .completion_prompt_manager_search {
    margin: 0.25em 0.25em 0.5em 0.25em;
}

#completion_prompt_manager .completion_prompt_manager_search_controls {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

#completion_prompt_manager .completion_prompt_manager_search_controls input {
    flex: 1 1 220px;
    min-width: 0;
    border-radius: 6px;
}

#completion_prompt_manager .prompt_manager_search_toggle_label {
    align-items: center;
    flex: 0 0 auto;
    white-space: nowrap;
}

#completion_prompt_manager .prompt_manager_search_help_button {
    flex: 0 0 auto;
    min-width: 2.25rem;
    padding-left: 0.65rem;
    padding-right: 0.65rem;
}

#completion_prompt_manager .prompt_manager_search_help_button i {
    pointer-events: none;
}

.prompt_manager_search_syntax_help {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.prompt_manager_search_syntax_section {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.prompt_manager_search_syntax_section h4 {
    margin: 0;
}

.prompt_manager_search_syntax_table_wrap {
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    overflow: hidden;
}

.prompt_manager_search_syntax_table {
    border-collapse: collapse;
    width: 100%;
}

.prompt_manager_search_syntax_table th,
.prompt_manager_search_syntax_table td {
    border-bottom: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 72%, transparent);
    padding: 0.65rem 0.8rem;
    text-align: left;
    vertical-align: top;
}

.prompt_manager_search_syntax_table thead th {
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 86%, transparent);
    font-size: 0.82rem;
    font-weight: 600;
}

.prompt_manager_search_syntax_table tbody tr:last-child td {
    border-bottom: none;
}

.prompt_manager_search_syntax_table code {
    white-space: nowrap;
}

@media (max-width: 700px) {
    .prompt_manager_search_syntax_table_wrap {
        border: none;
        overflow: visible;
    }

    .prompt_manager_search_syntax_table,
    .prompt_manager_search_syntax_table tbody,
    .prompt_manager_search_syntax_table tr,
    .prompt_manager_search_syntax_table td {
        display: block;
        width: 100%;
    }

    .prompt_manager_search_syntax_table thead {
        display: none;
    }

    .prompt_manager_search_syntax_table tbody {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
    }

    .prompt_manager_search_syntax_table tr {
        background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 50%, transparent);
        border: 1px solid var(--SmartThemeBorderColor);
        border-radius: 10px;
        overflow: hidden;
    }

    .prompt_manager_search_syntax_table td {
        border: none;
        padding: 0.55rem 0.75rem;
    }

    .prompt_manager_search_syntax_table td + td {
        border-top: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 72%, transparent);
    }

    .prompt_manager_search_syntax_table td::before {
        color: var(--SmartThemeQuoteColor);
        content: attr(data-label);
        display: block;
        font-size: 0.74rem;
        font-weight: 600;
        margin-bottom: 0.3rem;
        opacity: 0.9;
    }

    .prompt_manager_search_syntax_table code {
        white-space: normal;
        word-break: break-word;
    }
}


#completion_prompt_manager .completion_prompt_manager_footer {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    align-items: center;
    gap: 0.35em;
    padding: 0.35em 0.25em 0;
    width: 100%;
}

#completion_prompt_manager .completion_prompt_manager_footer a {
    font-size: 12px;
    opacity: 0.7;
    transition: opacity var(--animation-duration-2x);
}

#completion_prompt_manager .completion_prompt_manager_footer a:hover {
    opacity: 1;
}

#completion_prompt_manager .completion_prompt_manager_important a {
    font-weight: 600;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid.prompt-manager-overridden {
    margin-left: 0;
    color: var(--SmartThemeQuoteColor);
    cursor: pointer;
    opacity: 0.8;
}

#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .prompt-manager-marker-handle {
    cursor: grab;
    touch-action: none;
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    -webkit-user-drag: none;
    user-select: none;
}

#completion_prompt_manager_footer_append_prompt {
    font-size: 1em;
}

#prompt-manager-export-format-popup {
    padding: 0.25em;
    display: none;
}

#prompt-manager-export-format-popup[data-show] {
    display: block;
}

#completion_prompt_manager_popup {
    margin-top: 0;
}


#completion_prompt_manager_popup {
    overflow-y: auto;
    height: calc(100% - var(--topBarBlockSize));
    position: absolute;
    margin-left: auto;
    margin-right: auto;
    left: 0;
    right: 0;
    top: var(--topBarBlockSize);
    box-shadow: 0 4px 24px color-mix(in srgb, var(--SmartThemeShadowColor) 60%, transparent);
    padding: 1.25em;
    border: 1px solid var(--SmartThemeBorderColor);
    flex-direction: column;
    z-index: 3010 !important;
    border-radius: 0 0 12px 12px;
    background-color: var(--SmartThemeBlurTintColor);
    backdrop-filter: var(--SmartThemeBackdropFilter);
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);
}

#prompt-manager-export-format-popup {
    display: none;
}

.prompt-manager-export-format-popup-flex {
    display: flex;
    flex-direction: column;
}

.prompt-manager-export-format-popup-flex .row {
    display: flex;
    justify-content: space-between;
}

.prompt-manager-export-format-popup-flex a,
.prompt-manager-export-format-popup-flex span {
    display: flex;
    margin: auto 0;
    justify-content: space-between;
}

@media screen and (max-width: 412px) {
    #completion_prompt_manager_popup {
        max-width: 100%;
    }
}

@media screen and (max-width: 640px) {
    #completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_row > .completion_prompt_manager_popup_entry_form_control {
        min-width: 100%;
    }
}

.completion_prompt_manager_popup_entry_form_control:has(#completion_prompt_manager_popup_entry_form_prompt:disabled)>div:first-child::after {
    content: attr(external_piece_text);
    display: block;
    width: 100%;
    font-weight: 500;
    text-align: center;
}

.completion_prompt_manager_popup_entry_form_control #completion_prompt_manager_popup_entry_form_prompt:disabled {
    visibility: hidden;
}

#completion_prompt_manager_popup_entry_source_block {
    display: flex;
    justify-content: center;
}




#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto 3em;
    align-items: center;
    column-gap: 0.5em;
    padding: 0.45em 0.65em;
    cursor: pointer;
    user-select: none;
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 80%, transparent);
    border-left: 3px solid var(--SmartThemeQuoteColor);
    transition: background-color var(--animation-duration-2x);
}

#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group:hover {
    background: color-mix(in srgb, var(--SmartThemeBodyColor) 8%, var(--SmartThemeBlurTintColor));
}


#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group.is-drop-target {
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 22%, var(--SmartThemeBlurTintColor));
    border-left-color: var(--SmartThemeQuoteColor);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--SmartThemeQuoteColor) 60%, transparent);
}


#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-end {
    height: 1px;
    min-height: 0;
    padding: 0;
    margin: 0;
    border: 0;
    background: transparent;
    list-style: none;
    opacity: 0;
}
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-end-hidden {
    display: none;
}


.prompt-manager-group-toggle {
    font-size: 0.7em;
    opacity: 0.6;
    transition: transform 0.2s ease, opacity 0.15s;
    width: 1em;
    text-align: center;
}

#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group:hover .prompt-manager-group-toggle {
    opacity: 1;
}

li.prompt-manager-group.expanded .prompt-manager-group-toggle {
    transform: rotate(90deg);
}


.prompt-manager-group-info {
    display: flex;
    align-items: center;
    gap: 0.4em;
    min-width: 0;
    overflow: hidden;
}

.prompt-manager-group-icon {
    font-size: 0.85em;
    opacity: 0.6;
    flex-shrink: 0;
}

.prompt-manager-group-name {
    font-weight: 600;
    font-size: calc(var(--mainFontSize) * 0.92);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.prompt-manager-group-count {
    font-size: calc(var(--mainFontSize) * 0.8);
    opacity: 0.5;
    flex-shrink: 0;
}


.prompt-manager-group-actions {
    display: flex;
    align-items: center;
    gap: 0.4em;
    justify-content: flex-end;
}

.prompt-manager-group-actions > span {
    cursor: pointer;
    opacity: 0.4;
    transition: opacity var(--animation-duration-2x);
    font-size: calc(var(--mainFontSize) * 0.9);
}

.prompt-manager-group-actions > span:hover {
    opacity: 1;
}


@media (hover: hover) and (pointer: fine) {
    .prompt-manager-group-actions > span:not(.prompt-manager-group-toggle-all) {
        opacity: 0;
    }

    li.prompt-manager-group:hover .prompt-manager-group-actions > span {
        opacity: 0.5;
    }

    li.prompt-manager-group .prompt-manager-group-actions > span:hover {
        opacity: 1;
    }
}


.prompt-manager-group-tokens {
    font-size: calc(var(--mainFontSize) * 0.85);
    text-align: right;
    opacity: 0.7;
    font-variant-numeric: tabular-nums;
}


#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-child {

    border-left-width: 2px;
}


#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-child-hidden {
    display: none;
}

#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group.prompt-manager-group-hidden {
    display: none;
}


.prompt-manager-group-edit-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.5em 0.65em;
    gap: 0.5em;
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 10%, var(--SmartThemeBlurTintColor));
    border: 1px solid color-mix(in srgb, var(--SmartThemeQuoteColor) 30%, transparent);
    border-radius: 6px;
    margin: 0.25em 0.25em 0.5em;
    overflow: hidden;
    min-width: 0;
}

.prompt-manager-group-edit-toolbar-info {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.5em;
    font-size: calc(var(--mainFontSize) * 0.9);
    font-weight: 600;
    white-space: nowrap;
}

.prompt-manager-group-edit-toolbar-info .fa-object-group {
    color: var(--SmartThemeQuoteColor);
}

.prompt-manager-group-edit-label {
    white-space: nowrap;
}

.prompt-manager-group-edit-selected-count {
    font-weight: 400;
    opacity: 0.7;
}

.prompt-manager-group-edit-warning {
    color: var(--fullred);
    font-size: calc(var(--mainFontSize) * 0.82);
    font-weight: 400;
}

.prompt-manager-group-edit-toolbar-actions {
    display: flex;
    align-items: center;
    gap: 0.35em;
    flex-wrap: wrap;
    min-width: 0;
}

.prompt-manager-group-edit-toolbar-actions .menu_button {
    white-space: nowrap;
    flex-shrink: 0;
}

.prompt-manager-group-edit-toolbar-actions .menu_button i {
    margin-right: 0.25em;
}

.prompt-manager-group-edit-toolbar-actions .menu_button span {
    white-space: nowrap;
}

.prompt-manager-group-edit-separator {
    width: 1px;
    height: 1.2em;
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 30%, transparent);
    margin: 0 0.15em;
    flex-shrink: 0;
}


.prompt-manager-group-select {
    cursor: pointer;
    opacity: 0.5;
    transition: opacity 0.1s, color 0.1s;
    font-size: 1em;
}

.prompt-manager-group-select.selected {
    color: var(--SmartThemeQuoteColor);
    opacity: 1;
}


.prompt-manager-group-indicator {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
}

#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-editing {
    position: relative;
}


.prompt-manager-group-indicator[data-group-color="0"] { background: #5b8def; }
.prompt-manager-group-indicator[data-group-color="1"] { background: #4ecdc4; }
.prompt-manager-group-indicator[data-group-color="2"] { background: #f7b731; }
.prompt-manager-group-indicator[data-group-color="3"] { background: #e056a0; }
.prompt-manager-group-indicator[data-group-color="4"] { background: #a78bfa; }
.prompt-manager-group-indicator[data-group-color="5"] { background: #f97316; }
.prompt-manager-group-indicator[data-group-color="6"] { background: #22d3ee; }
.prompt-manager-group-indicator[data-group-color="7"] { background: #84cc16; }


.prompt-manager-group-header-btn {
    cursor: pointer;
    font-size: calc(var(--mainFontSize) * 0.9);
    padding: 0.15em 0.5em;
    border-radius: 4px;
    display: inline-flex !important;
    flex-direction: row !important;
    align-items: center;
    gap: 0.3em;
    color: var(--SmartThemeQuoteColor);
    text-decoration: none;
    white-space: nowrap;
    flex-shrink: 0;
    margin: 0;
    width: auto !important;
}

.prompt-manager-group-header-btn span {
    flex-direction: row !important;
    white-space: nowrap;
}

.prompt-manager-header-right {
    display: flex;
    flex-direction: row !important;
    align-items: center;
    gap: 0.5em;
    flex-shrink: 0;
    white-space: nowrap;
}

.prompt-manager-header-token-count {
    white-space: nowrap;
    flex-shrink: 0;
}


.prompt-manager-group-toggle-all.all-enabled {
    color: var(--SmartThemeQuoteColor);
}


.prompt-manager-group-edit-label {
    display: flex;
    align-items: center;
    gap: 0.5em;
    padding: 0.35em 0.65em 0.35em 0.85em;
    position: relative;
    font-size: calc(var(--mainFontSize) * 0.85);
    font-weight: 600;
    opacity: 0.7;
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 70%, transparent);
}

.prompt-manager-group-edit-label-name {
    display: flex;
    align-items: center;
    gap: 0.35em;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.prompt-manager-group-edit-label-actions {
    display: flex;
    align-items: center;
    gap: 0.4em;
}

.prompt-manager-group-edit-label-actions > span {
    cursor: pointer;
    opacity: 0.5;
    transition: opacity var(--animation-duration-2x);
}

.prompt-manager-group-edit-label-actions > span:hover {
    opacity: 1;
}


#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-editing {
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr);
    align-items: center;
    column-gap: 0.5em;
    padding: 0.45em 0.65em;
    position: relative;
    cursor: pointer;
    transition: background-color var(--animation-duration-2x);
}

#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-editing:hover {
    background: color-mix(in srgb, var(--SmartThemeBodyColor) 6%, var(--SmartThemeBlurTintColor));
}




.prompt-manager-group-edit-toggle {
    width: 16px;
    text-align: center;
    flex-shrink: 0;
    cursor: pointer;
    transition: transform 0.2s ease;
    font-size: var(--font-size-sm, 0.85em);
    opacity: 0.6;
}
.prompt-manager-group-edit-toggle:hover {
    opacity: 1;
}
.prompt-manager-group-edit-label.collapsed .prompt-manager-group-edit-toggle {
    transform: rotate(0deg);
}
.prompt-manager-group-edit-label:not(.collapsed) .prompt-manager-group-edit-toggle {
    transform: rotate(90deg);
}

.prompt-manager-group-editing-hidden {
    display: none !important;
}


.prompt-manager-group-subgroup {
    opacity: 0.5;
    cursor: pointer;
    margin-left: 0.5em;
}
.prompt-manager-group-subgroup:hover {
    opacity: 1;
}

/* css/st-tailwind.css */
.text_warning {
    color: rgb(220 173 16);
}

.text_danger {
    color: var(--fullred);
}

.highlighted {
    color: black;
    background-color: yellow;
    text-shadow: none !important;
}

.m-t-0 {
    margin-top: 0;
}

.m-t-1 {
    margin-top: 1em;
}

.m-t-2 {
    margin-top: 2em;
}

.m-t-3 {
    margin-top: 3em;
}

.m-t-4 {
    margin-top: 4em;
}

.m-t-5 {
    margin-top: 5em;
}

.m-b-1 {
    margin-bottom: 1em;
}

.m-b-2 {
    margin-bottom: 2em;
}

.m-b-3 {
    margin-bottom: 3em;
}

.m-b-4 {
    margin-bottom: 4em;
}

.m-b-5 {
    margin-bottom: 5em;
}

.tooltip {
    cursor: help;
}

.margin-bot-10px,
.marginBot10 {
    margin-bottom: 10px !important;
}

.marginTop10 {
    margin-top: 10px !important;
}

.marginBot5 {
    margin-bottom: 5px !important;
}

.marginTop5 {
    margin-top: 5px !important;
}

.marginTopBot5 {
    margin-top: 5px !important;
    margin-bottom: 5px !important;
}

.margin5 {
    margin: 5px;
}

.marginLeft5 {
    margin-left: 5px;
}

.overflowYAuto {
    overflow-y: auto;
}

.heightMinContent {
    height: min-content;
}

.justifySpaceBetween {
    justify-content: space-between;
}

.justifySpaceEvenly {
    justify-content: space-evenly;
}

.justifySpaceAround {
    justify-content: space-around;
}

.alignitemsflexstart {
    align-items: flex-start !important;
}

.alignItemsFlexEnd {
    align-items: flex-end !important;
}

.alignItemsBaseline {
    align-items: baseline !important;
}

.alignSelfStart {
    align-self: start;
}

.gap0 {
    gap: 0 !important;
}

.gap3px {
    gap: 3px !important;
}

.gap5px {
    gap: 5px !important;
}

.gap10px {
    gap: 10px !important;
}

.gap10h20v {
    gap: 10px 20px !important;
}

.gap10h5v {
    gap: 5px 10px !important;
}

.wide10pMinFit {
    width: 10%;
    min-width: fit-content;
}

.wide100pLess70px {
    width: calc(100% - 70px);
}

.wideMax100px {
    max-width: 100px;
}

.width100px {
    width: 100px;
}

.widthUnset {
    width: unset;
}

.no-border {
    border: none !important;
}

.no-shadow {
    box-shadow: none !important;
}

.height100p {
    height: 100%;
}

.height100pSpaceEvenly {
    align-content: space-evenly;
    height: 100%;
}

.height32px {
    height: 32px;
}

.TxtLrgBoldCenter {
    text-align: center;
    font-size: large;
    font-weight: 600;
}

.textAlignCenter {
    text-align: center;
}

.margin-right-10px {
    margin-right: 10px;
}


.success {
    color: green;
}

.failure {
    color: red;
}

.optional {
    color: lightgray;
}

.monospace {
    font-family: var(--monoFontFamily);
}

.expander {
    flex-grow: 1;
}

.redOverlayGlow {
    color: #800;
    opacity: 0.8 !important;
    text-shadow: none !important;
}

.width100p {
    width: 100%;
}

.flex {
    display: flex;
}

.flexBasis100p {
    flex-basis: 100%;
}

.flexBasis50p {
    flex-basis: 50%
}

.flexBasis25p {
    flex-basis: 25%
}

.flexBasis200px {
    flex-basis: 200px
}

.flexBasis48p {
    flex-basis: 48%
}

.flexBasis30p {
    flex-basis: 30%;
}

.flex-container {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
}

.flexNoGap {
    gap: unset !important;
}

.flexGrow {
    flex-grow: 1;
}

.flexShrink {
    flex-shrink: 1
}

.flexWrap {
    flex-wrap: wrap;
}

.flexnowrap,
.flexNoWrap {
    flex-wrap: nowrap;
}

.inline-flex {
    display: inline-flex;
}

.inline-block {
    display: inline-block;
}

.alignitemscenter,
.alignItemsCenter {
    align-items: center;
}

.alignitemsstart,
.alignItemsStart {
    align-items: start;
}

.overflow-hidden {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.maxWidth200px {
    max-width: 200px;
}

.alignContentFlexStart {
    align-content: flex-start;
}

.alignContentCenter {
    align-content: center;
}

.overflowHidden {
    overflow: hidden;
}

.overflowYScroll {
    overflow-y: scroll;
}

.padding0 {
    padding: 0;
}

.padding5 {
    padding: 5px;
}

.padding10 {
    padding: 10px;
}

.margin0 {
    margin: 0;
}

.margin0auto {
    margin: 0 auto;
}

.margin-r5 {
    margin-right: 5px;
}

.margin-r2 {
    margin-right: 2px;
}

.flexAuto {
    flex: auto;
}

.flex0 {
    flex: 0;
}

.flex1 {
    flex: 1;
}

.flex2 {
    flex: 2 !important;
}

.flex3 {
    flex: 3;
}

.flex4 {
    flex: 4;
}

.flexFlowColumn {
    flex-flow: column;
}

.flexFlowRow {
    flex-flow: row;
}

.wideMinContent {
    width: min-content;
}

.flexWide50p {
    flex: 50%;
}

.wide25p {
    width: 25%;
}

.wide30p {
    width: 30% !important;
}

.justifyLeft {
    text-align: start;
    justify-content: left;
    margin-left: unset;
}

.justifyCenter {
    justify-content: center;
    margin: 0 auto;
}

.justifyContentSpaceAround {
    justify-content: space-around;
}

.justifyContentFlexStart {
    justify-content: flex-start;
}

.justifyContentFlexEnd {
    justify-content: flex-end;
}

.spaceEvenly {
    justify-content: space-evenly;
}

.spaceBetween {
    justify-content: space-between;
}

.widthNatural {
    width: unset !important;
    min-width: unset !important;
    max-width: unset !important;
}

.widthFreeExpand {
    width: -webkit-fill-available;
    width: -moz-available;
}

.wide100p {
    width: 100%;
}

.wide50p {
    width: 50%;
}

.wide50px {
    width: 50px;
}

.indent20p {
    margin-left: 20px;
}

.textarea_compact {
    font-size: calc(var(--mainFontSize) * 0.95);
    line-height: 1.2;
}

.hoverglow {
    transition: opacity var(--animation-duration-2x);
}

.hoverglow:hover {
    opacity: 1 !important;
    cursor: pointer;
}

input:disabled,
textarea:disabled {
    cursor: not-allowed;
    filter: brightness(0.5);
}

#AdvancedFormatting .disabled {
    filter: brightness(0.5);
}

.debug-red {
    border: 1px solid red !important;
}

.debug-yellow {
    border: 1px solid yellow !important;
}

.debug-green {
    border: 1px solid green !important;
}

.debug-blue {
    border: 1px solid blue !important;
}

.debug-purple {
    border: 1px solid purple !important;
}

.fontsize120p {
    font-size: calc(var(--mainFontSize) * 1.2) !important;
}

.fontsize90p {
    font-size: calc(var(--mainFontSize) * 0.9) !important;
}

.fontsize80p {
    font-size: calc(var(--mainFontSize) * 0.8) !important;
}

.fontsize60p {
    font-size: calc(var(--mainFontSize) * 0.6) !important;
}

.paddingBottom5px {
    padding: unset;
    padding-bottom: 5px;
}

.paddingTopBot5 {
    padding: 5px 0;
}

.paddingLeftRight5 {
    padding: 0 5px;
}

.heightFitContent {
    height: fit-content;
}

.widthFitContent {
    width: fit-content;
    min-width: fit-content;
}

.flexGap2 {
    gap: 2px;
}

.flexGap5 {
    gap: 5px;
}

.flexGap10 {
    gap: 10px;
}

.opacity50p {
    opacity: 0.5
}

.grayscale {
    filter: grayscale(100%);
}

.opacity1 {
    opacity: 1 !important;
}

.circleborder30px {
    right: 30px;
    top: 10px;
    position: absolute;
    border: 1px solid var(--SmartThemeBodyColor);
    border-radius: 100%;
    aspect-ratio: 1 / 1;
    height: 30px;
    text-align: center;
    padding: 5px;
}

ul.li-padding-b-1 li {
    padding-bottom: 1em;
}

ul.li-padding-b-2 li {
    padding-bottom: 2em;
}

ul.li-padding-b-5 li {
    padding-bottom: 5em;
}

ul.li-padding-bot5 li {
    padding-bottom: 5px;
}

ul.li-padding-bot10 li {
    padding-bottom: 10px;
}

.wordBreakAll {
    word-break: break-all;
}

/* css/rm-groups.css */
.group_pagination {
    display: flex;
    justify-content: center;
    align-items: center;
}

#rm_group_chats_block .tag.filterByFolder,
#rm_group_chats_block .tag.filterByGroups {
    display: none;
}

#rm_button_group_chats h2 {
    margin-top: auto;
    margin-bottom: auto;
    color: rgb(188, 193, 200, 1);
    border: 1px solid var(--SmartThemeBorderColor);
    ;
    background-color: rgba(0, 0, 0, 0.3);
    padding: 6px;
    border-radius: 10px;
}

#rm_group_chats_block {
    display: none;
    align-items: flex-start;
    padding: 0 5px;
    overflow-y: auto;
}

#rm_group_chats_block h3,
#rm_group_chats_block h5 {
    margin-top: 5px;
    margin-bottom: 5px;
}

#rm_group_buttons>div {
    display: flex;
    flex-direction: column;
}

#rm_group_buttons .checkbox {
    display: flex;
}

#rm_group_buttons .checkbox h4 {
    display: inline-block;
}

#rm_group_buttons>input {

    cursor: pointer;
    user-select: none;
}

#rm_group_buttons>input:disabled {
    filter: brightness(0.3);
    cursor: unset;
}

#rm_group_buttons textarea {
    margin: 0px;
    min-width: 200px;
}

#rm_group_members,
#rm_group_add_members {
    margin-top: 0.25rem;
    margin-bottom: 0.5rem;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: 10px;
    background-color: var(--black30a);
    padding: 2px;
}

#rm_group_buttons_expander {
    flex-grow: 1;
}

#rm_group_delete {
    color: rgb(190, 0, 0);
}

#rm_group_members:empty {
    width: 100%;
    padding: 0.5em 0;
}

#rm_group_members:empty::before {
    content: attr(group_empty_text);

    font-weight: bolder;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    opacity: 0.8;
}

#rm_group_add_members:empty {
    width: 100%;
}

#rm_group_add_members_header {
    display: flex;
    flex-direction: row;
    width: 100%;
    column-gap: 10px;
}

#rm_group_add_members_header input {
    flex: 1;
    width: 100%;
}

#rm_group_add_members:empty::before {
    content: attr(no_characters_text);

    font-weight: bolder;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    opacity: 0.8;
}

.group_member_icon {
    display: flex;
    column-gap: 10px;
    align-items: center;
    justify-content: end;
    flex-grow: 1;
}

.group_member {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
    padding: 5px;
    border-radius: 10px;
}

.group_member .group_member_name {
    flex-grow: 1;
    margin-left: 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    width: calc(100% - 110px);
    display: flex;
    gap: 5px;
    height: 100%;
    flex-direction: column;
    justify-content: center;
}

.group_member_icon .flex-container {
    gap: 0px;
}

#rm_group_members .right_menu_button,
#rm_group_add_members .right_menu_button {
    padding: 0px;
    height: 20px;
    display: flex;
    align-items: center;
}

#rm_group_members .right_menu_button[data-action="speak"],
#rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="disable"] {
    opacity: 0.4;
    filter: brightness(0.5);
    transition: all var(--animation-duration-2x) ease-in-out;
}


#rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="disable"]:hover {
    opacity: inherit;
    filter: drop-shadow(0px 0px 5px rgb(243, 166, 65));
}

#rm_group_members .group_member.disabled .right_menu_button[data-action="enable"] {
    filter: drop-shadow(0px 0px 5px rgb(243, 166, 65));
}


#rm_group_members .right_menu_button[data-action="speak"]:hover {
    opacity: inherit;
    filter: drop-shadow(0px 0px 5px rgb(153, 255, 153));
}


#rm_group_add_members .right_menu_button:not([data-action="add"], [data-action="view"]),
#rm_group_members .right_menu_button[data-action="add"],
#rm_group_members .group_member.disabled .right_menu_button[data-action="disable"],
#rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="enable"] {
    display: none;
}

.group_select {
    display: flex;
    flex-direction: row;
    padding: 5px;
    border-radius: 10px;
    cursor: pointer;
}

.group_select:hover {
    background-color: var(--white30a);
}

.group_select.avatar {
    padding: 0;
}

.group_select.missing-avatar.inline_avatar {
    justify-content: center;
}

.group_select .avatar {
    flex: 0;
}

.group_select .group_icon {
    width: 20px;
    height: 20px;
    margin: 0 10px;
}

.group_select .group_fav_icon {
    filter: drop-shadow(0px 0px 1px black);
    color: #c5b457;
    font-size: 12px;
    order: -1;
    margin-left: -18px;
    margin-top: 3px;
}

.group_member .avatar {
    flex-shrink: 0;
    flex-basis: auto;
}

/* css/group-avatars.css */
.avatar_collage {
    border-radius: 50%;
    position: relative;
    overflow: hidden;
}

.avatar_collage img {
    position: absolute;
    overflow: hidden;
}

.collage_2 .img_1 {
    left: 0;
    top: 0;
    max-width: 50%;
    max-height: 100%;
    width: 50%;
    height: 100%;
}

.collage_2 .img_2 {
    left: 50%;
    top: 0;
    max-width: 50%;
    max-height: 100%;
    width: 50%;
    height: 100%;
}

.collage_3 .img_1 {
    left: 0;
    top: 0;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_3 .img_2 {
    left: 50%;
    top: 0;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_3 .img_3 {
    left: 0;
    top: 50%;
    max-width: 100%;
    max-height: 50%;
    width: 100%;
    height: 50%;
}

.collage_4 .img_1 {
    left: 0;
    top: 0;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_4 .img_2 {
    left: 50%;
    top: 0;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_4 .img_3 {
    left: 0;
    top: 50%;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

.collage_4 .img_4 {
    left: 50%;
    top: 50%;
    max-width: 50%;
    max-height: 50%;
    width: 50%;
    height: 50%;
}

/* css/toggle-dependent.css */
:root {
    --big-avatar-height-factor: 1.8;
    --big-avatar-width-factor: 1.2;
    --big-avatar-border-factor: 5;
}

body.tts .mes[is_system="true"] .mes_narrate {
    display: none;
}

body.sd .sd_message_gen,
body.sd.illustration-enabled .sd_illustration_gen,
body.translate .mes_translate,
body.tts .mes_narrate {
    display: inline-block;
}

body.sd.illustration-enabled .mes[is_user="true"] .sd_illustration_gen,
body.sd.illustration-enabled .mes[is_system="true"] .sd_illustration_gen {
    display: none;
}

body:not(.tts) #ttsExtensionNarrateAll {
    display: none;
}

body.no-hotswap .hotswap,
body.no-hotswap .hotswap~hr,
body.no-timer .mes_timer,
body.no-timestamps .timestamp,
body.no-tokenCount .tokenCounterDisplay,
body.no-mesIDDisplay .mesIDDisplay,
body.no-modelIcons .icon-svg,
body.hideChatAvatars .mesAvatarWrapper .avatar {
    display: none !important;
}

body.no-hotswap #CharListButtonAndHotSwaps .flex-container {
    flex-wrap: nowrap;
    align-items: flex-end;
    flex-flow: row;
}

body.hideChatAvatars .last_mes:not(.smallSysMes) {
    padding-bottom: 20px !important;
}

body.hideChatAvatars.no-timer.no-tokenCount.no-mesIDDisplay .swipe_left {
    left: 0px;
}

body.hideChatAvatars .swipe_left {
    left: 7px;
}

body.square-avatars .avatar,
body.square-avatars .avatar img {
    border-radius: var(--avatar-base-border-radius) !important;
}

body.rounded-avatars .avatar,
body.rounded-avatars .avatar img {
    border-radius: var(--avatar-base-border-radius-rounded) !important;
}



body.charListGrid #rm_print_characters_block {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
    flex-direction: row;
    justify-content: space-around;
    align-content: flex-start;
}

body.charListGrid #rm_print_characters_block .bogus_folder_select,
body.charListGrid #rm_print_characters_block .character_select,
body.charListGrid #rm_print_characters_block .group_select,
#user_avatar_block.gridView .avatar-container {
    width: 30%;
    align-items: flex-start;
    height: min-content;
    flex-direction: column;
    overflow: hidden;
    max-width: 100px;
}


body.charListGrid #rm_print_characters_block .character_name_block {
    gap: 0;
    margin-bottom: 0;
}

body.charListGrid #rm_print_characters_block .bogus_folder_select .ch_name,
body.charListGrid #rm_print_characters_block .bogus_folder_select .bogus_folder_counter,
body.charListGrid #rm_print_characters_block .character_select .ch_name,
body.charListGrid #rm_print_characters_block .group_select .ch_name,
body.charListGrid #rm_print_characters_block .group_select .group_select_counter,
#user_avatar_block.gridView .avatar-container .ch_name,
#user_avatar_block.gridView .avatar-container .bogus_folder_counter,
#user_avatar_block.gridView .avatar-container .group_select_counter,
#user_avatar_block.gridView .avatar-container .ch_additional_info {
    width: 100%;
    max-width: 100px;
    text-align: center;
    font-size: calc(var(--mainFontSize) * .8);
}

body.charListGrid #rm_print_characters_block .bogus_folder_select .character_name_block,
body.charListGrid #rm_print_characters_block .character_select .character_name_block,
body.charListGrid #rm_print_characters_block .group_select .group_name_block,
#user_avatar_block.gridView .avatar-container .character_name_block {
    width: 100%;
    flex-direction: column;
}

body.charListGrid #rm_print_characters_block .bogus_folder_select .character_select_container,
body.charListGrid #rm_print_characters_block .character_select .character_select_container,
body.charListGrid #rm_print_characters_block .group_select .group_select_container,
#user_avatar_block.gridView .avatar-container .character_select_container,
#user_avatar_block.gridView .avatar-container .group_select_container {
    width: 100%;
    justify-content: center;
    max-width: 100px;
}

body.charListGrid #rm_print_characters_block .group_select {
    width: 30%;
    height: min-content;
    align-items: center !important;
    flex-direction: column;
    overflow: hidden;
    max-width: 100px;
}

body.charListGrid #rm_print_characters_block .group_select .group_name_block {
    width: 100%;
}

body.charListGrid #rm_print_characters_block .ch_description,
body.charListGrid #rm_print_characters_block .tags_inline,
body.charListGrid #rm_print_characters_block .group_select_block_list,
body.charListGrid #rm_print_characters_block .ch_avatar_url,
body.charListGrid #rm_print_characters_block .character_version,
body.charListGrid #rm_print_characters_block .character_name_block_sub_line,
#user_avatar_block.gridView .avatar-container .ch_description,
body.charListGrid #rm_print_characters_block .bogus_folder_select_back .bogus_folder_back_placeholder {
    display: none;
}

body.charListGrid #rm_print_characters_block .bogus_folder_select_back .avatar {
    display: flex !important;
}




body.charListGrid #rm_print_characters_block .ch_additional_info {
    display: none;
}



body.big-avatars .character_select .avatar,
body.big-avatars .group_select .avatar,
body.big-avatars .bogus_folder_select .avatar {
    flex: unset;
}

body.big-avatars .avatar {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));

    border-style: none;
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;

    overflow: visible;
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));
}

body.big-avatars #user_avatar_block .avatar,
body.big-avatars #user_avatar_block .avatar_upload {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));
}

body.big-avatars #user_avatar_block .avatar img {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));
}

body.big-avatars .avatar img {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));
    object-fit: cover;
    object-position: center;
    border: 1px solid var(--SmartThemeBorderColor);
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));
}

body.big-avatars .bogus_folder_select_back .bogus_folder_back_placeholder {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
}

body:not(.big-avatars) .avatar_collage {
    min-width: var(--avatar-base-width);
    aspect-ratio: 1 / 1;
}

body:not(.big-avatars) .avatar_collage img {
    border-radius: 0% !important;
}

body.big-avatars .avatar_collage {
    min-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    max-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));
    aspect-ratio: 2 / 3;
}

body.big-avatars .ch_description,
body.big-avatars .avatar-container .ch_description {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    white-space: pre-line;
    text-overflow: unset;
}

body.big-avatars .avatars_inline_small .avatar,
body.big-avatars .avatars_inline_small .avatar img {
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) * var(--inline-avatar-small-factor));
}

body.big-avatars .avatars_inline {
    max-height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) + 2 * var(--avatar-base-border-radius));
}

body.big-avatars .avatars_inline.avatars_multiline {
    max-height: fit-content;
}

body.big-avatars .avatars_inline.avatars_inline_small {
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) * var(--inline-avatar-small-factor) + 2 * var(--avatar-base-border-radius));
}

body.big-avatars .avatars_inline.avatars_inline_small.avatars_multiline {
    height: inherit;
}

body:not(.big-avatars) .avatars_inline_small .avatar_collage {
    min-width: calc(var(--avatar-base-width) * var(--inline-avatar-small-factor));
}

body.big-avatars .avatars_inline_small .avatar_collage {
    min-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));
    max-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));
}



body.big-avatars .collage_2 .img_1 {
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;
}

body.big-avatars .collage_2 .img_2 {
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 !important;
}

body.big-avatars .collage_3 .img_1 {
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 0 !important;
}

body.big-avatars .collage_3 .img_2 {
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 !important;
}

body.big-avatars .collage_3 .img_3 {
    border-radius: 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;
}

body.big-avatars .collage_4 .img_1 {
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 0 !important;
}

body.big-avatars .collage_4 .img_2 {
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 !important;
}

body.big-avatars .collage_4 .img_3 {
    border-radius: 0 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;
}

body.big-avatars .collage_4 .img_4 {
    border-radius: 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 !important;
}





body.bubblechat .mes {
    padding: 10px;
    border-radius: 10px;
    background-color: var(--SmartThemeBotMesBlurTintColor);
    margin-bottom: 5px;
    border: 1px solid var(--SmartThemeBorderColor);
}

body.bubblechat .mes[is_user="true"] {
    background-color: var(--SmartThemeUserMesBlurTintColor);
}




body.documentstyle #chat .mes:not(.last_mes) {
    padding: 5px 10px 0px 10px;
}

body.documentstyle .last_mes {
    padding-top: 0;
}

body.documentstyle #chat .mes .mes_text {
    padding: 0;
}

body.documentstyle #chat .mes .mes_block {
    margin-right: 30px;
}

body.documentstyle #chat .mes .mes_text {
    margin-left: 20px;
}

body.documentstyle #chat .last_mes .mes_text {
    margin-left: 20px;
    min-height: 70px;
}

body.documentstyle #chat.delete_mode .last_mes .mes_text {
    margin-left: 0px;
}

body.documentstyle #chat .last_mes .swipe_left {
    left: 5px;
}

body.documentstyle #chat .mes .mesAvatarWrapper,
body.documentstyle #chat .mes .mes_block .ch_name .name_text,
body.documentstyle #chat .mes .mes_block .ch_name .timestamp,
body.documentstyle #chat .mes .mes_block .ch_name .timestamp-icon,
body.documentstyle .mes:not(.last_mes) .ch_name .mes_buttons {
    display: none !important;
}

body.documentstyle #chat .mes_block .ch_name {
    min-height: unset;
}



body.no-blur * {
    backdrop-filter: unset !important;
}



body.no-blur #bg1,
body.no-blur #bg_custom {
    filter: unset;

}

body.no-blur #top-bar,
body.no-blur #send_form {
    background-color: var(--SmartThemeBlurTintColor);
}



body.waifuMode #top-bar {
    border-radius: 0 0 20px 20px;
    border: 1px solid var(--SmartThemeBorderColor);
}

body.waifuMode #sheld {
    height: 40vh;
    height: 40dvh;
    top: calc(100% - 40vh);
    bottom: 0;
}

body.waifuMode #chat {
    border-top: 1px solid var(--SmartThemeBorderColor);
    border-radius: 20px 20px 0 0;
}

body.waifuMode #expression-wrapper {
    justify-content: center;
}

body.waifuMode .expression-holder {
    max-height: 90vh;
    max-width: 90vw;
    height: 90vh;
    width: fit-content;
    bottom: 0;
    filter: drop-shadow(2px 2px 2px #51515199);
    z-index: 2;
    margin: 0 auto;
    left: 0;
    right: 0;
}

body.waifuMode .zoomed_avatar {
    min-width: 100px;
    min-height: 100px;
    max-height: 90vh;
    max-width: 90vh;
    width: calc((100vw - var(--sheldWidth)) /2);
    position: absolute;
    padding: 0;
    filter: drop-shadow(2px 2px 2px #51515199);
    z-index: 29;
    overflow: hidden;
    display: none;
    left: 0;
    right: 0;
    margin: 0 auto;
    top: 50px;
    aspect-ratio: 2 / 3;
    height: auto;
}



body.movingUI .drag-grabber {
    display: inline;
}

body.movingUI #sheld,
body.movingUI .drawer-content,
body.movingUI #expression-holder,
body.movingUI .zoomed_avatar,
body.movingUI .draggable,
body.movingUI #floatingPrompt {
    resize: both;
}

#expression-image.default,
#expression-holder:has(.default) {
    height: 120px;
    margin-top: 0;
    top: 50px;
    justify-content: center;
}



body.noShadows * {
    text-shadow: none !important;
}

body.expandMessageActions .mes .mes_buttons .extraMesButtons {
    display: inherit !important;
}

body.expandMessageActions .mes .mes_buttons .extraMesButtonsHint {
    display: none !important;
}

#smooth_streaming_control:has(#smooth_streaming:not(:checked))~#smooth_streaming_speed_control,
#smooth_streaming_control:has(#smooth_streaming:not(:checked))~#smooth_streaming_no_think_control {
    display: none;
}

.mdhotkey_icon {
    opacity: 0.6;
}

label[for="trim_spaces"]:has(input:checked) i.warning {
    display: none;
}

label[for="trim_spaces"]:not(:has(input:checked)) small {
    color: var(--warning);
    opacity: 1;
}

#claude_function_prefill_warning {
    display: none;
    color: red;
    font-weight: bold;
}

#openai_settings:has(#openai_function_calling:checked):has(#claude_assistant_prefill:not(:placeholder-shown)) #claude_function_prefill_warning {
    display: flex;
    align-items: center;
    gap: 5px;
    margin: 10px 0;
}

#kimi_partial_config {
    display: none;
}

#openai_settings:has(#kimi_partial_mode:checked) #kimi_partial_config {
    display: block;
    flex-basis: 100%;
}

#kimi_partial_warning {
    display: none;
    color: red;
    font-weight: bold;
}

#openai_settings:has(#kimi_partial_mode:checked):has(#openai_function_calling:checked) #kimi_partial_warning {
    display: flex;
    align-items: center;
    gap: 5px;
    margin: 10px 0;
}

#connection_profile_function_calling_plain_text_error_retry_block,
#connection_profile_function_calling_plain_text_retry_attempts_block {
    display: none;
}

#rm_api_block:has(#connection_profile_function_calling_plain_text:checked) #connection_profile_function_calling_plain_text_error_retry_block {
    display: block;
}

#rm_api_block:has(#connection_profile_function_calling_plain_text:checked):has(#connection_profile_function_calling_plain_text_error_retry:checked) #connection_profile_function_calling_plain_text_retry_attempts_block {
    display: flex;
}

#mistralai_other_models:empty {
    display: none;
}

#banned_tokens_block_ooba:not(:has(#send_banned_tokens_textgenerationwebui:checked)) #banned_tokens_controls_ooba {
    filter: brightness(0.5);
}

#openai_settings input[type="checkbox"]:not(:checked)~[data-cc-toggle],
#openai_settings input[type="checkbox"]:not(:checked)~*:has([data-cc-toggle]),
#openai_settings [data-cc-toggle="false"]>.icon-supported,
#openai_settings [data-cc-toggle="true"]>.icon-unsupported {
    display: none;
}

#openai_settings [data-cc-toggle="true"]>.icon-supported {
    color: var(--active);
}

#openai_settings [data-cc-toggle="false"]>.icon-unsupported {
    color: var(--golden);
}

#advanced-formatting-cc-notice {
    display: none;
    gap: 5px;
    align-items: baseline;
    margin: 5px 0;
    padding: 5px 10px;
}

#top-settings-holder:has(#main_api option[value="openai"]:checked) #advanced-formatting-cc-notice {
    display: flex;
}

#top-settings-holder:has(#main_api option[value="openai"]:checked) #AdvancedFormatting [data-cc-null] {
    opacity: 0.5;
    filter: grayscale(0.5);
    cursor: not-allowed;
}

#request_images_block:has(#openai_request_images:not(:checked)) #request_images_settings {
    display: none;
}

#openai_settings:has(#openai_function_calling:not(:checked)) #tool_call_recurse_limit_block {
    display: none;
}

#adaptive_p_block[data-all-samplers-hidden="true"] {
    display: none;
}

#openrouter_provider_warning_text,
#openrouter_provider_warning_chat {
    color: var(--warning);
    margin-left: 5px;
}


:where(#send_form[data-composer-draft-layout="flex"])[data-composer-draft-wrap] > #nonQRFormItems {
    flex-wrap: wrap;
    row-gap: 4px;
}

:where(#send_form[data-composer-draft-layout="flex"])[data-composer-draft-wrap] #send_textarea {
    order: 0;
    flex: 1 0 100%;
    min-width: 0;
    min-height: calc(1.4em + 14px);
    padding: 10px 10px 4px;
    resize: none;
}

:where(#send_form[data-composer-draft-layout="flex"])[data-composer-draft-wrap] :is(#leftSendForm, #rightSendForm) {
    width: unset;
    flex-wrap: nowrap;
    align-items: center;
}

:where(#send_form[data-composer-draft-layout="flex"])[data-composer-draft-wrap] #rightSendForm {
    margin-left: auto;
}

#send_form[data-composer-draft-animating] {
    overflow: hidden;
}

#send_form[data-composer-draft-animating] > #nonQRFormItems {
    align-items: flex-end;
    align-content: flex-end;
}

#send_form[data-composer-draft-animating] #send_textarea {
    overflow-y: hidden;
    resize: none;
}

#send_form[data-composer-draft-animating] :is(#leftSendForm, #rightSendForm) {
    position: relative;
    z-index: 1;
}

/* css/mobile-styles.css */
@media screen and (max-width: 1000px) {

    #UI-Theme-Block,
    #UI-Customization,
    #power-user-options-block,
    #ContextSettings,
    #InstructSettingsColumn,
    #InstructSequencesColumn {
        flex-basis: 100%;
    }

    #rm_button_panel_pin_div,
    #lm_button_panel_pin_div {
        display: none;
    }

    #rm_button_characters {
        font-size: var(--topBarIconSize);
    }

    #CharListButtonAndHotSwaps {
        align-items: center;
    }

    #send_form.compact #leftSendForm,
    #send_form.compact #rightSendForm {
        flex-wrap: nowrap;
        width: unset;
    }

    #sheldWidthToggleBlock {
        display: none;
    }

    #bg_menu_content,
    #bg_custom_content {
        grid-template-columns: repeat(var(--bg-thumb-columns, 3), 1fr);
    }

    .bg_folder_grid {
        grid-template-columns: repeat(var(--bg-thumb-columns, 3), 1fr);
    }

    .bg_folder_tile .bg_folder_tile_menu {
        opacity: 0;
        visibility: hidden;
        transform: scale(0.9);
    }

    .bg_folder_tile:hover .bg_folder_tile_menu,
    .bg_folder_tile:focus-within .bg_folder_tile_menu {
        display: none;
    }

    .bg_folder_tile.mobile-menu-open .bg_folder_tile_menu {
        display: flex;
        opacity: 1;
        visibility: visible;
        transform: scale(1);
        z-index: 4;
    }

    .bg_folder_tile.mobile-menu-open .mobile-only-menu-toggle {
        opacity: 0;
        pointer-events: none;
    }

    .bg_folder_tile .mobile-only-menu-toggle {
        display: flex;
        align-items: center;
        justify-content: center;
        position: absolute;
        top: 5px;
        right: 5px;
        width: 30px;
        height: 30px;
        background-color: rgba(0, 0, 0, 0.4);
        color: white;
        border-radius: 6px;
        z-index: 3;
        cursor: pointer;
        backdrop-filter: blur(2px);
    }

    .bg_folder_tile .jg-button {
        width: 30px;
        height: 30px;
    }

    .bg_list {
        width: unset;
    }

    .bg_button {
        font-size: 15px;
    }

    #Backgrounds .bg_example .BGSampleTitle {
        opacity: 1;
        bottom: 0px;
    }

    .bg_example:hover .jg-menu,
    .bg_example:focus-within .jg-menu {
        display: none;
    }

    .bg_example.mobile-menu-open .jg-menu {
        display: flex;
        opacity: 1;
        visibility: visible;
        transform: scale(1);
        z-index: 4;
    }

    .bg_example.mobile-menu-open .mobile-only-menu-toggle {
        opacity: 0;
        pointer-events: none;
    }

    .bg_example .mobile-only-menu-toggle {
        display: flex;
        align-items: center;
        justify-content: center;
        position: absolute;
        top: 5px;
        right: 5px;
        width: 30px;
        height: 30px;
        background-color: rgba(0, 0, 0, 0.4);
        color: white;
        border-radius: 6px;
        z-index: 3;
        cursor: pointer;
        backdrop-filter: blur(2px);
    }

    .bg_example .jg-button {
        width: 30px;
        height: 30px;
    }

    #background_fitting {
        max-width: 6em;
    }

    #Backgrounds.drawer-content.openDrawer.bg-drawer-layout {
        width: 100dvw;
        max-width: 100dvw;
    }

    #bg_tabs .bg_tabs_list .bg_tab_button {
        min-width: 6em;
    }

    #add_background_button_top>span,
    #auto_background>span,
    #bg_add_folder_button>span,
    #bg_selection_mode_button>span:not(#bg_group_select_count),
    #bg_group_add_to_folder_button>span,
    #bg_folder_remove_selected_button>span {
        display: none;
    }

    #bg_group_select_count:not(:empty) {
        display: inline !important;
    }

    .bg_folder_breadcrumb {
        gap: 5px;
    }

    .bg_folder_breadcrumb .expander {
        min-width: 0;
    }

    #bg_current_folder_name {
        min-width: 0;
        flex: 1 1 auto;
    }

    #extensions_settings,
    #extensions_settings2 {
        width: 100% !important;
        min-width: 100% !important;
    }

    body:not(.waifuMode) .zoomed_avatar {
        min-width: 100px;
        min-height: 100px;
        position: absolute;
        padding: 0;
        filter: drop-shadow(2px 2px 2px #51515199);
        z-index: 30;
        overflow: hidden;
        right: 0;
        width: fit-content;
        max-height: calc(60vh - 60px);
        max-height: calc(60dvh - 60px);
        max-width: 90vw;
        max-width: 90dvw;
        left: 50%;
        top: 50%;
        transform: translateX(-50%) translateY(-50%);
        align-items: center;
        justify-content: center;
        height: fit-content;
        width: 100%;
    }

    .zoomed_avatar .dragClose {
        display: unset;
    }


    #persona-management-block,
    #character_popup .flex-container {
        flex-direction: column;
    }

    #user-settings-block [name="UserSettingsRowTwo"] {
        flex-direction: column;
        align-items: stretch;
    }

    #account_controls {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
    }

    #settingsSearch {
        width: 100%;
        min-width: 0;
        flex: 1 1 100%;
    }

    #WIMultiSelector {
        align-self: normal;
    }

    .WIEntryContentAndMemo {
        flex-flow: column;
    }

    .WIEntryContentAndMemo .world_entry_thin_controls {
        width: 100%;
    }

    .world_entry_form_control.world_entry_form_horizontal {

        align-items: flex-start;
        row-gap: 0.5rem;
    }

    .world_entry_form_control.world_entry_form_horizontal .world_popup_expander {
        display: none;
    }

    .world_entry .inline-drawer-toggle {
        align-self: center;
        padding-bottom: 0;
    }

    #worldInfoScanningCheckboxes {
        flex-flow: row;
        flex-wrap: wrap;
    }


    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-detach-action,
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-edit-action,
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-plugin-extra-action {
        margin-right: 0.6em;
    }

    body {
        touch-action: none;
        overflow: hidden;
        position: fixed;
    }

    .world_entry_form_control {

    }

    .drawer-content {
        min-width: unset;
        width: 100dvw;
        max-height: calc(100vh - 45px);
        max-height: calc(100dvh - 45px);
        position: fixed;
        left: 0;
        top: 5px;
        border: 1px solid var(--SmartThemeBorderColor);
    }

    .drawer-content .floating_panel_maximize,
    .drawer-content .inline-drawer-maximize {
        display: none;
    }

    #select_chat_popup {
        align-items: start;
        height: min-content;
        align-content: start;
        max-width: unset;
    }

    #wiActivationSettings,
    #wiTopBlock {
        flex-direction: column;
    }

    #top-settings-holder,
    #top-bar {
        position: fixed;
        width: 100vw;
        width: 100dvw;
    }

    body,
    #bg1,
    #bg_custom {
        background-attachment: scroll !important;
    }

    #bg1,
    #bg_custom {
        height: 100vh !important;
        height: 100dvh !important;
        width: 100vw !important;
        width: 100dvw !important;
        background-position: center;
        transition: none !important;
    }


    #sheld,
    #character_popup,
    .drawer-content {
        width: 100dvw !important;
        margin: 0 auto;
        max-width: 100dvw;
        left: 0 !important;
        resize: none !important;
        top: var(--topBarBlockSize);
    }

    .wi-settings {
        flex-direction: column;
        gap: 5px !important;
    }

    #WIEntryHeaderTitlesPC {
        display: none;
    }

    .WIEntryHeaderTitleMobile {
        display: block !important;
    }

    #character_popup,
    #world_popup {
        overflow-y: auto;
    }

    #character_popup,
    #send_form {
        border: 1px solid var(--SmartThemeBorderColor);
        backdrop-filter: var(--SmartThemeBackdropFilter2x);
        max-width: 100dvw;
    }

    #chat {
        border-left: 1px solid var(--SmartThemeBorderColor);
        border-right: 1px solid var(--SmartThemeBorderColor);
        border-bottom: 1px solid var(--SmartThemeBorderColor);
        align-items: start;
        align-content: start;
        overflow-y: auto;
        overflow-x: hidden
    }

    .mes_buttons {
        font-size: calc(var(--mainFontSize)*1.2);
    }

    .drag-grabber,
    .pull-tab {
        display: none !important;

    }

    #groupCurrentMemberPopoutButton {
        display: none;
    }

    #right-nav-panel,
    #left-nav-panel,
    #floatingPrompt,
    #cfgConfig,
    #logprobsViewer,
    #movingDivs>div {

        height: calc(100vh - 45px);
        height: calc(100dvh - 45px);
        min-width: 100dvw !important;
        width: 100dvw !important;
        max-width: 100dvw !important;
        overflow-y: hidden;
        border-left: 1px solid var(--SmartThemeBorderColor);
        border-right: 1px solid var(--SmartThemeBorderColor);
        border-bottom: 1px solid var(--SmartThemeBorderColor);
        border-radius: 0 0 20px 20px;
        top: var(--topBarBlockSize) !important;
        left: 0 !important;
        backdrop-filter: var(--SmartThemeBackdropFilter2x);

        @starting-style {
            height: 0;
        }
    }

    #left-nav-panel:not(.openDrawer),
    #right-nav-panel:not(.openDrawer) {
        height: 0;
    }



    #floatingPrompt,
    #cfgConfig,
    #logprobsViewer,
    #movingDivs>div {
        height: min-content;
    }

    #right-nav-panel h4 {
        margin: 5px auto;
    }

    #result_info {
        font-size: calc(var(--mainFontSize) - .1rem);
    }



    #character_popup {
        width: 100%;
        border-radius: 0 0 20px 20px;
        margin-top: 0px;
        height: calc(100% - var(--topBarBlockSize));
    }

    .drawer25pWidth {
        flex-basis: max(calc(100% / 4 - 10px), 190px);
    }

    .drawer33pWidth {
        flex-basis: max(calc(100% / 3 - 10px), 190px);
    }

    .expression-holder {
        display: none;
    }

    body.waifuMode #sheld {
        height: 40vh;
        height: 40dvh;
        top: 60vh;
        top: 60dvh;
        bottom: 0 !important;
    }

    body:not(.waifuMode) #expression-wrapper {
        visibility: hidden;
    }

    #visual-novel-wrapper {
        position: unset !important;
    }

    body.waifuMode .expression-holder {


        max-width: 100vw;
        height: 100vh;
        width: max-content;
        margin: 0 auto;
        position: absolute;
        left: 0;
        right: 0;
        filter: drop-shadow(2px 2px 2px #51515199);
        z-index: 1 !important;
    }

    body.waifuMode img.expression {
        object-fit: cover;
    }

    body.waifuMode .zoomed_avatar_container {
        height: 100%;
    }

    body.waifuMode .zoomed_avatar {
        width: fit-content;
        max-height: calc(60vh - 60px);
        max-height: calc(60dvh - 60px);
        max-width: 90vw;
        max-width: 90dvw;
    }

    .scrollableInner {
        overflow-y: auto;
        overflow-x: hidden;
        max-height: calc(100vh - 90px);
        max-height: calc(100dvh - 90px);
    }

    .horde_multiple_hint {
        display: none;
    }




    .popup {
        width: calc(100dvw - 16px);
        max-width: calc(100dvw - 16px);
        padding: 4px 10px;
    }


 .popup .popup-content {
 min-height: 80px;
 overflow-y: auto;
 }


    .popup textarea.popup-input {
        max-height: 25dvh;
        flex-shrink: 1;
    }


    .popup .popup-controls {
        gap: 10px;
        margin-top: 8px;
    }


    .popup.large_dialogue_popup {
        height: calc(100dvh - 16px) !important;
        max-width: calc(100dvw - 16px) !important;
    }


    .popup.wide_dialogue_popup,
    .popup.wider_dialogue_popup {
        min-width: unset;
        width: calc(100dvw - 16px);
        max-width: calc(100dvw - 16px);
    }

    select[multiple] {
        max-height: 50px;
        overflow-y: auto;
    }
}


@media screen and (max-width: 1000px) and (orientation: landscape) {
    body.waifuMode img.expression {
        object-fit: contain;
    }

    .tag.excluded:after {
        top: unset;
        bottom: unset;
    }

    body:not(.waifuMode) .zoomed_avatar {
        max-height: calc(60vh - 60px);
        max-height: calc(60dvh - 60px);
        max-width: 90vw;
        max-width: 90dvw;
        left: 50%;
        top: 50%;
        transform: translateX(-50%) translateY(-50%);
        align-items: center;
        justify-content: center;
        height: fit-content;
        width: 100%;
    }
}


@media screen and (max-width: 450px) {

    body:not(.waifuMode) .zoomed_avatar {
        min-width: 100px;
        min-height: 100px;
        max-height: 50vh;
        max-width: 90vw;
        position: absolute;
        padding: 0;
        filter: drop-shadow(2px 2px 2px #51515199);
        z-index: 30;
        overflow: hidden;
        display: none;
        right: 0;
        left: 50%;
        top: 50%;
        transform: translateX(-50%) translateY(-50%);
        align-items: center;
        justify-content: center;
        height: fit-content;
        width: 100%;
    }

    .drawer25pWidth {
        flex-basis: max(calc(100% / 2 - 10px), 180px);
    }

    .drawer33pWidth {
        flex-basis: max(calc(100% / 2 - 10px), 180px);
    }

    .tag.excluded:after {
        top: unset;
        bottom: unset;
    }

    body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #sheld {
        top: 0 !important;
        height: var(--doc-height) !important;
        max-height: var(--doc-height) !important;
    }

    body.luker-immersive-mode.luker-immersive-keep-top-bar #sheld {
        height: calc(var(--doc-height) - var(--topBarBlockSize)) !important;
        max-height: calc(var(--doc-height) - var(--topBarBlockSize)) !important;
    }

    body.luker-immersive-mode #chat {
        max-height: calc(var(--doc-height) - var(--bottomFormBlockSize)) !important;
    }


    #leftSendForm,
    #rightSendForm {
        width: 1.15em;
        flex-wrap: wrap;
        height: unset;
    }
}


@supports (-webkit-touch-callout: none) {
    body {
        margin: 0 auto;
    }

    #top-bar {
        width: 100vw;
    }

    #sheld {
        margin: unset;
        padding: unset;
        width: unset;
        height: unset;
        min-width: unset;
        max-width: unset;
        min-height: unset;
        max-height: unset;
        width: 100vw;
        width: 100dvw;
        height: calc(100vh - 36px);
        height: calc(100dvh - 36px);
        padding-right: max(env(safe-area-inset-right), 0px);
        padding-left: max(env(safe-area-inset-left), 0px);
        padding-bottom: 0;
    }

    body.PWA #sheld {
        padding-right: max(env(safe-area-inset-right), 2px);
        padding-left: max(env(safe-area-inset-left), 2px);
        padding-bottom: max(env(safe-area-inset-bottom), 15px);

    }

    #character_popup,
    #world_popup,
    #left-nav-panel,
    #right-nav-panel,
    .drawer-content {
        width: unset;
        height: unset;
        min-width: unset;
        max-width: unset;
        min-height: unset;
        max-height: unset;
        backdrop-filter: var(--SmartThemeBackdropFilter2x);
        left: 0;
        right: 0;
        top: 0;
        margin: 0 auto;
        height: calc(100vh - 70px);
        height: calc(100dvh - 70px);
        width: calc(100dvw - 5px);
        max-height: calc(100vh - 70px);
        max-height: calc(100dvh - 70px);
        max-width: calc(100dvw - 5px);

    }

    #character_popup,
    #world_popup,
    .drawer-content {
        margin-top: 36px;
    }

    .scrollableInner {
        overflow-y: auto;
        overflow-x: hidden;
    }

    #horde_model {
        height: unset;
    }


    html.luker-ios-app #sheld {
        height: calc(var(--doc-height) - var(--topBarBlockSize));
        max-height: calc(var(--doc-height) - var(--topBarBlockSize));
    }

    html.luker-ios-app #send_form {
        border-bottom: none;
        border-bottom-left-radius: 0;
        border-bottom-right-radius: 0;
    }
}


@media screen and (max-width: 1000px) {
    #WorldInfo #world_popup_entries_list > .world_entry {
        min-width: 0;
        max-width: 100%;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-card-entry {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        padding: 2px 8px;
        position: static;
    }


    #WorldInfo #world_popup_entries_list > .world_entry:not(.bulk-selected) .wi-card-entry:hover {
        border-color: var(--SmartThemeBorderColor);
    }

    #WorldInfo #world_popup_entries_list > .world_entry:not(.bulk-selected) .wi-card-entry:focus-within {
        border-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 55%, var(--SmartThemeBorderColor));
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--SmartThemeQuoteColor) 12%, transparent);
    }


    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
        align-items: center;
        padding: 0;
        position: relative;
        background: transparent;
        cursor: default;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:hover {
        background: transparent !important;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-drag-handle {
        display: none;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header-main {
        grid-column: 1;
        grid-row: 1;
        display: grid;
        grid-template-columns: 24px 24px minmax(0, 1fr) 24px;
        gap: 4px;
        width: 100%;
        min-width: 0;
        overflow: visible;
    }


    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header-fields {
        display: contents;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header > .menu_button {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        min-width: 40px;
        height: 40px;
        min-height: 40px;
        margin: 0;
        padding: 0;
        border-radius: 7px;
        cursor: pointer;
        flex: 0 0 40px;
    }


    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select {
        width: 24px;
        min-width: 24px;
        height: 24px;
        min-height: 24px;
        flex-basis: 24px;
        justify-self: center;
        border-radius: 6px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle {
        border: 1px solid transparent;
        background: transparent;
        transition:
            background-color var(--animation-duration-2x),
            border-color var(--animation-duration-2x),
            opacity var(--animation-duration-2x);
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle {
        grid-column: 1;
        grid-row: 1;
        align-self: center;
        padding-bottom: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle {
        grid-column: 2;
        grid-row: 1;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-title-row {
        grid-column: 3;
        grid-row: 1;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 4px;
        align-items: center;
        min-width: 0;
        width: 100%;
        flex: none;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-title-row > .flex-container,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-title-row textarea[name="comment"] {
        min-width: 0;
        width: 100%;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-title-row select[name="entryStateSelector"] {
        display: none !important;
        box-sizing: border-box;
        width: 36px !important;
        min-width: 0 !important;
        max-width: 36px !important;
        height: max(1.5em, calc(var(--mainFontSize) + 12px));
        padding: 1px 12px 1px 3px;
        background-position: right 4px center;
        background-size: 7px 5px;
        flex: none;
    }


    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select {
        grid-column: 4;
        grid-row: 1;
        align-self: center;
        z-index: 1;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header > :is(.move_entry_button, .duplicate_entry_button, .delete_entry_button, .trace_activation_button) {
        display: none;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .wi-entry-header-main {
        grid-column: 1 / -1;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-title-row {
        grid-template-columns: minmax(0, 1fr) 36px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-title-row select[name="entryStateSelector"] {
        display: block !important;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-injection-grid {
        grid-column: 1 / -1;
        grid-row: 2;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
        align-items: stretch;
        width: 100%;
        min-width: 0;
        padding-top: 6px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid > .world_entry_form_control {
        min-width: 0;
        width: auto;
        align-items: stretch;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid .WIEntryHeaderTitleMobile {
        display: block;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid :is(select, input.wideMax100px) {
        box-sizing: border-box;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        flex: none;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > :is(.move_entry_button, .duplicate_entry_button, .delete_entry_button, .trace_activation_button) {
        grid-row: 2;
        display: inline-flex;
        align-self: center;
        justify-self: center;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .move_entry_button {
        grid-column: 1;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .duplicate_entry_button {
        grid-column: 2;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .delete_entry_button {
        grid-column: 3;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .trace_activation_button {
        grid-column: 4;
    }


    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:hover .wi-entry-toggle:not(:hover) {
        opacity: 0.6;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle:active,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle:active,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header > .menu_button:active {
        background: color-mix(in srgb, var(--SmartThemeBodyColor) 12%, transparent);
        border-color: color-mix(in srgb, var(--SmartThemeBodyColor) 24%, var(--SmartThemeBorderColor));
    }


    #WorldInfo #world_popup_entries_list > .world_entry .inline-drawer-outlet {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        padding-top: 8px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit {
        display: grid;
        gap: 12px;
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        max-width: 100%;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-main-grid,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        margin: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-main-grid {
        display: grid;
        gap: 10px;
        align-items: stretch;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings {
        display: block;
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        border-top: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings > .wi-entry-advanced-toggle {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 40px;
        padding: 6px 8px;
        cursor: pointer;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings > .wi-entry-advanced-toggle strong {
        color: var(--SmartThemeBodyColor);
        font-size: 1em;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings > .wi-entry-advanced-content {
        display: none;
        box-sizing: border-box;
        gap: 0;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        padding-bottom: 4px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-section-title {
        width: 100%;
        min-width: 0;
        margin-top: 8px;
        padding: 4px 2px 2px;
        color: var(--SmartThemeBodyColor);
        font-size: 0.82em;
        font-weight: 600;
        letter-spacing: 0.03em;
        border-bottom: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 35%, transparent);
    }

    #WorldInfo #world_popup_entries_list > .world_entry :is(.wi-entry-basic-title, .wi-entry-strategy-title) {
        display: none;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-content > .wi-entry-section-title:first-child {
        margin-top: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-content > :is(.wi-entry-overrides-grid, .wi-entry-timing-grid, .wi-entry-filter-grid, .wi-entry-bottom-controls) {
        border-top: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-content > .wi-entry-overrides-grid {
        padding-top: 4px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid {
        display: grid;
        grid-template-columns: minmax(92px, 0.65fr) minmax(0, 1.35fr);
        grid-template-areas:
            "primary primary"
            "logic secondary";
        gap: 8px;
        align-items: end;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid > .keyprimary {
        grid-area: primary;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid > .wi-entry-logic-control {
        grid-area: logic;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid > .keysecondary {
        grid-area: secondary;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-auto-flow: row dense;
        gap: 8px;
        align-items: end;
        padding-top: 10px;
        border-top: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 70%, transparent);
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid > .world_entry_form_control:has(> :is(input, select)[name="outletName"]),
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid > .world_entry_form_control:has(> :is(input, select)[name="automationId"]) {
        grid-column: 1 / -1;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit :is(.world_entry_form_control, .range-block-range, .select2-container) {
        min-width: 0;
        max-width: 100%;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit :is(input.text_pole, textarea.text_pole, select.text_pole, select.keyselect),
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid select {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        max-width: 100%;
    }


    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid .select2-selection--multiple {
        box-sizing: border-box;
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        min-height: 42px;
        height: auto;
        padding: 3px 4px;
        overflow: visible;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid .select2-selection--multiple .select2-selection__rendered {
        display: flex;
        flex: 1 1 100%;
        flex-wrap: wrap;
        align-items: center;
        gap: 3px;
        width: 100%;
        min-width: 0;
        margin: 0;
        padding: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid .select2-search--inline {
        flex: 1 1 100%;
        min-width: 0;
        width: 100%;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid .select2-search--inline textarea.select2-search__field {
        box-sizing: border-box;
        display: block;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100%;
        min-height: 36px;
        height: 36px;
        margin: 0 !important;
        padding: 6px 7px;
        line-height: 1.25;
        overflow: hidden;
        overflow-wrap: anywhere;
        resize: none;
    }


    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid select[multiple]:not(.select2-hidden-accessible) {
        box-sizing: border-box;
        height: 6.5rem;
        min-height: 0;
        max-height: 6.5rem;
        overflow-y: auto;
        padding: 2px 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid:has(select[multiple]:not(.select2-hidden-accessible)) {
        grid-template-columns: minmax(0, 1fr);
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid select[multiple]:not(.select2-hidden-accessible) option {
        padding: 0.3rem 0.5rem;
        line-height: 1.3;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit :is(select.widthNatural, select.widthFitContent) {
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit .select2-container {
        width: 100% !important;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-block {
        display: block;
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        padding: 10px 0 4px 9px;
        border-left: 2px solid color-mix(in srgb, var(--SmartThemeQuoteColor) 65%, var(--SmartThemeBorderColor));
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-heading {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 6px 8px;
        align-items: center;
        width: 100%;
        min-width: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:hover {
        background: transparent;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-title {
        min-width: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-meta {
        white-space: nowrap;
        text-align: end;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid {
        grid-column: 1 / -1;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
        gap: 6px 8px;
        align-items: start;
        width: 100%;
        min-width: 0;
        padding-top: 4px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid > .flex-container {
        min-width: 0;
        gap: 4px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid label.checkbox {
        align-items: flex-start;
        min-width: 0;
        margin: 0;
        line-height: 1.25;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid label.checkbox > input {
        flex: 0 0 auto;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid label.checkbox > span {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-block textarea[name="content"] {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        max-width: 100%;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .commentContainer:empty {
        display: none;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bottom-controls,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources {
        padding-top: 10px;
        border-top: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 70%, transparent);
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        align-items: end;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid > :first-child {
        grid-column: 1 / -1;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid > *,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid > * {
        min-width: 0;
        width: auto;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        align-items: start;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bottom-controls {
        display: none;
        width: 100%;
        min-width: 0;
        padding: 0;
        border: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bottom-controls > .wi-enter-footer-text {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
        width: 100%;
        min-width: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bottom-controls label.checkbox {
        min-width: 0;
        margin: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources {
        box-sizing: border-box;
        min-width: 0;
        padding-top: 0;
        border-top: 0;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings + .wi-entry-extra-sources {
        margin-top: -8px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources > .inline-drawer-header {
        min-height: 40px;
        padding-inline: 8px;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources > .inline-drawer-content {
        gap: 8px;
        min-width: 0;
    }
}

@media screen and (min-width: 400px) and (max-width: 1000px) {
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid > .world_entry_form_control:has(> :is(input, select)[name="outletName"]),
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid > .world_entry_form_control:has(> :is(input, select)[name="automationId"]) {
        grid-column: span 2;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid > :first-child {
        grid-column: span 2;
    }
}

@media screen and (min-width: 430px) and (max-width: 1000px) {
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-injection-grid {
        grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr));
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media screen and (min-width: 480px) and (max-width: 1000px) {
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid {
        grid-template-columns: minmax(0, 1fr) minmax(7rem, 0.45fr) minmax(0, 1fr);
        grid-template-areas: "primary logic secondary";
    }
}

@media screen and (min-width: 600px) and (max-width: 1000px) {
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-injection-grid {
        grid-template-columns: minmax(12rem, 18rem) repeat(3, minmax(5rem, 7rem));
        justify-content: start;
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid {
        grid-template-columns: minmax(0, 2fr) repeat(4, minmax(0, 1fr));
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid > :first-child {
        grid-column: auto;
    }
}

@media screen and (min-width: 760px) and (max-width: 1000px) {
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid {
        grid-template-columns: repeat(6, minmax(0, 1fr));
    }
}

@media screen and (max-width: 429.98px) {
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-injection-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid > [name="PositionBlock"] {
        grid-column: 1 / -1;
    }
}

@media screen and (max-width: 359.98px) {
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources > .inline-drawer-content {
        flex-direction: column;
    }
}

@media screen and (max-width: 1000px) and (hover: hover) and (pointer: fine) {
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle:hover,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle:hover,
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select:not(:has(input:checked)):hover {
        opacity: 1;
        background: color-mix(in srgb, var(--SmartThemeBodyColor) 8%, transparent);
        border-color: color-mix(in srgb, var(--SmartThemeBodyColor) 20%, var(--SmartThemeBorderColor));
    }

    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:hover .wi-entry-toggle:hover {
        opacity: 1;
    }
}


@media screen and (max-width: 1000px) and (hover: none) {
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle:hover:not(:active),
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle:hover:not(:active),
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select:not(:has(input:checked)):hover:not(:active) {
        background: transparent !important;
        border-color: transparent !important;
    }
}

/* css/luker-tabs.css */
.luker-tabs { display: flex; flex-direction: column; gap: 8px; }
.luker-tabs-bar {
    display: flex; flex-direction: row; gap: 4px;
    border-bottom: 1px solid var(--SmartThemeBorderColor, rgba(255,255,255,0.15));
    padding-bottom: 0;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x proximity;
    scrollbar-width: thin;
}
.luker-tabs-tab {
    background: transparent;
    border: 0;
    color: var(--SmartThemeBodyColor, currentColor);
    padding: 6px 12px;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    white-space: nowrap;
    scroll-snap-align: start;
    font-size: 0.95em;
    opacity: 0.75;
    transition: opacity 0.15s, border-color 0.15s;
}
.luker-tabs-tab:hover { opacity: 1; }
.luker-tabs-tab.active {
    opacity: 1;
    border-bottom-color: var(--SmartThemeQuoteColor, #6ea3ff);
    font-weight: 600;
}
.luker-tabs-panes { display: block; }
.luker-tabs-pane { display: block; }
.luker-tabs-pane[hidden] { display: none !important; }

@media (max-width: 720px) {
    .luker-tabs-bar {
        -webkit-mask-image: linear-gradient(to right, black calc(100% - 24px), transparent 100%);
                mask-image: linear-gradient(to right, black calc(100% - 24px), transparent 100%);
    }
}

/* css/luker-manage-bound-presets.css */
#luker_manage_bound_presets_dialog {
    display: flex;
    flex-direction: column;
    gap: 0.75em;

    width: min(42em, 100%);
    max-width: 100%;
}

#luker_manage_bound_presets_dialog .luker-mbp-heading {
    margin: 0 0 0.25em 0;
    font-size: 1.1em;
}

#luker_manage_bound_presets_dialog .luker-mbp-rows {
    display: flex;
    flex-direction: column;
    gap: 0.4em;
    max-height: 60vh;
    overflow-y: auto;
}

#luker_manage_bound_presets_dialog .luker-mbp-row {
    display: flex;
    align-items: center;
    gap: 0.75em;
    padding: 0.5em 0.75em;
    border: 1px solid color-mix(in oklab, var(--SmartThemeBodyColor) 15%, transparent);
    border-radius: 6px;
    background: color-mix(in oklab, var(--SmartThemeBodyColor) 3%, transparent);
}

#luker_manage_bound_presets_dialog .luker-mbp-name {
    flex: 1 1 auto;
    min-width: 0;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

#luker_manage_bound_presets_dialog .luker-mbp-actions {
    display: flex;
    align-items: center;
    gap: 0.4em;
    flex: 0 0 auto;
    flex-wrap: wrap;
    justify-content: flex-end;
}

#luker_manage_bound_presets_dialog .luker-mbp-default-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.15em 0.6em;
    border-radius: 4px;
    background: color-mix(in oklab, var(--SmartThemeQuoteColor, gold) 25%, transparent);
    color: var(--SmartThemeBodyColor);
    font-size: 0.85em;
    font-weight: 600;
}

#luker_manage_bound_presets_dialog .luker-mbp-empty {
    padding: 1em;
    text-align: center;
    color: color-mix(in oklab, var(--SmartThemeBodyColor) 60%, transparent);
    font-style: italic;
}

#luker_manage_bound_presets_dialog .luker-mbp-add {
    display: flex;
    align-items: center;
    gap: 0.5em;
    padding-top: 0.5em;
    border-top: 1px solid color-mix(in oklab, var(--SmartThemeBodyColor) 15%, transparent);
    flex-wrap: wrap;
}

#luker_manage_bound_presets_dialog .luker-mbp-add-label {
    flex: 0 0 auto;
}

#luker_manage_bound_presets_dialog .luker-mbp-add-select {
    flex: 1 1 15em;
    min-width: 0;
}


@media (max-width: 720px) {
    #luker_manage_bound_presets_dialog .luker-mbp-row {
        flex-direction: column;
        align-items: stretch;
    }
    #luker_manage_bound_presets_dialog .luker-mbp-actions {
        justify-content: flex-start;
    }
    #luker_manage_bound_presets_dialog .luker-mbp-add {
        flex-direction: column;
        align-items: stretch;
    }
    #luker_manage_bound_presets_dialog .luker-mbp-add-label,
    #luker_manage_bound_presets_dialog .luker-mbp-add-select,
    #luker_manage_bound_presets_dialog .luker-mbp-add-button {
        flex: 0 0 auto;
        width: 100%;
    }
}



#luker_clear_bound_presets_dialog {
    display: flex;
    flex-direction: column;
    gap: 0.75em;
    width: min(48em, 100%);
    max-width: 100%;
}

#luker_clear_bound_presets_dialog .luker-cbp-heading {
    margin: 0 0 0.25em 0;
    font-size: 1.1em;
}

#luker_clear_bound_presets_dialog .luker-cbp-intro {
    margin: 0;
    color: color-mix(in oklab, var(--SmartThemeBodyColor) 75%, transparent);
}

#luker_clear_bound_presets_dialog .luker-cbp-bulk {
    display: flex;
    gap: 0.5em;
    flex-wrap: wrap;
}

#luker_clear_bound_presets_dialog .luker-cbp-rows {
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    max-height: 60vh;
    overflow-y: auto;
}

#luker_clear_bound_presets_dialog .luker-cbp-row {
    display: flex;
    align-items: center;
    gap: 0.75em;
    padding: 0.5em 0.75em;
    border: 1px solid color-mix(in oklab, var(--SmartThemeBodyColor) 15%, transparent);
    border-radius: 6px;
    background: color-mix(in oklab, var(--SmartThemeBodyColor) 3%, transparent);
}

#luker_clear_bound_presets_dialog .luker-cbp-slot {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 0.5em;
    min-width: 8em;
    max-width: 14em;
}

#luker_clear_bound_presets_dialog .luker-cbp-slot-name {
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
}

#luker_clear_bound_presets_dialog .luker-cbp-default-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.15em 0.5em;
    border-radius: 4px;
    background: color-mix(in oklab, var(--SmartThemeQuoteColor, gold) 25%, transparent);
    color: var(--SmartThemeBodyColor);
    font-size: 0.8em;
    font-weight: 600;
    flex: 0 0 auto;
}

#luker_clear_bound_presets_dialog .luker-cbp-choice {
    flex: 1 1 auto;
    display: flex;
    align-items: center;
    gap: 0.5em;
    flex-wrap: wrap;
    justify-content: flex-end;
}

#luker_clear_bound_presets_dialog .luker-cbp-choice-label {
    display: inline-flex;
    align-items: center;
    gap: 0.3em;
    white-space: nowrap;
    cursor: pointer;
}

#luker_clear_bound_presets_dialog .luker-cbp-global-name {
    flex: 1 1 10em;
    min-width: 6em;
}

#luker_clear_bound_presets_dialog .luker-cbp-global-name[disabled] {
    opacity: 0.5;
    pointer-events: none;
}

@media (max-width: 720px) {
    #luker_clear_bound_presets_dialog .luker-cbp-row {
        flex-direction: column;
        align-items: stretch;
    }
    #luker_clear_bound_presets_dialog .luker-cbp-slot {
        max-width: none;
    }
    #luker_clear_bound_presets_dialog .luker-cbp-choice {
        justify-content: flex-start;
    }
    #luker_clear_bound_presets_dialog .luker-cbp-global-name {
        flex: 0 0 auto;
        width: 100%;
    }
}

/* scripts/lens-shared/grouped-preset-select.css */
.luker-gpselect {
    position: relative;
    display: inline-flex;
    align-items: stretch;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
}

.luker-gpselect.flex1 {
    flex: 1 1 auto;
    min-width: 0;
}

#luker_manage_bound_presets_dialog .luker-gpselect:has(> .luker-mbp-add-select) {
    flex: 1 1 15em;
    min-width: 0;
}

@media (max-width: 720px) {
    #luker_manage_bound_presets_dialog .luker-gpselect:has(> .luker-mbp-add-select) {
        flex: 0 0 auto;
        width: 100%;
    }
}

.luker-gpselect-native {
    position: absolute !important;
    inset: 0 !important;
    width: 1px !important;
    height: 1px !important;
    min-width: 0 !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    opacity: 0 !important;
    pointer-events: none !important;
    overflow: hidden !important;
    clip-path: inset(50%) !important;
}


.luker-gpselect-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    width: 100%;
    min-width: 0;
    min-height: 30px;
    padding: 4px 8px;
    margin: 0;
    box-sizing: border-box;
    border: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.25));
    border-radius: 5px;
    background-color: var(--black30a, rgba(0, 0, 0, 0.3));
    color: var(--SmartThemeBodyColor, inherit);
    font: inherit;
    font-size: inherit;
    line-height: 1.3;
    text-align: left;
    cursor: pointer;
    transition: border-color 140ms ease, background-color 140ms ease;
}

.luker-gpselect-trigger:hover:not(:disabled) {
    border-color: var(--SmartThemeQuoteColor, var(--SmartThemeBorderColor));
}

.luker-gpselect-trigger:focus-visible,
.luker-gpselect.is-open .luker-gpselect-trigger {
    outline: none;
    border-color: var(--SmartThemeQuoteColor, #3fd0b4);
}

.luker-gpselect-trigger:disabled {
    opacity: 0.55;
    cursor: not-allowed;
}

.luker-gpselect-trigger__label {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.luker-gpselect-trigger__caret {
    flex: none;
    display: inline-flex;
    align-items: center;
    opacity: 0.7;
    transition: transform 140ms ease;
}

.luker-gpselect.is-open .luker-gpselect-trigger__caret {
    transform: rotate(180deg);
}


.luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-dormant) .luker-gpselect-trigger {
    opacity: 0.6;
    transition: opacity var(--lw-dur, 160ms) var(--lw-ease, ease);
}

.luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-linked) .luker-gpselect-trigger {
    outline: 1.5px solid var(--lw-accent, var(--SmartThemeQuoteColor, #3fd0b4));
    outline-offset: 2px;
    border-radius: var(--lw-r-xs, 4px);
    background-color: var(--lw-accent-soft, rgba(63, 208, 180, 0.08));
}

.luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-pulse) .luker-gpselect-trigger {
    animation: luker-bsum-pulse 1200ms var(--lw-ease, ease-out);
    border-radius: var(--lw-r-xs, 4px);
}


.luker-gpselect-panel {
    inset: auto;
    margin: 0;
    padding: 0;
    position: fixed;
    z-index: 2147483000;
    pointer-events: auto;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    border: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.25));
    border-radius: 6px;
    background-color: var(--SmartThemeBlurTintColor, #1c1d22);
    color: var(--SmartThemeBodyColor, #e8e8ec);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.42);
    overflow: hidden;
    font-size: 13px;
}

.luker-gpselect-search {
    flex: none;
    position: relative;
    display: flex;
    align-items: center;
    padding: 6px;
    border-bottom: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.14));
}

.luker-gpselect-search__input {
    width: 100%;
    min-width: 0;
    height: 30px;
    padding: 0 26px 0 8px;
    margin: 0;
    box-sizing: border-box;
    border: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.2));
    border-radius: 4px;
    background-color: var(--black30a, rgba(0, 0, 0, 0.28));
    color: inherit;
    font: inherit;
    font-size: 12.5px;
    outline: none;
}

.luker-gpselect-search__input:focus {
    border-color: var(--SmartThemeQuoteColor, #3fd0b4);
}

.luker-gpselect-search__input::-webkit-search-cancel-button {
    -webkit-appearance: none;
    appearance: none;
}

.luker-gpselect-search__clear {
    position: absolute;
    right: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: 4px;
    background: transparent;
    color: inherit;
    opacity: 0.7;
    cursor: pointer;
}

.luker-gpselect-search__clear[hidden] {
    display: none;
}

.luker-gpselect-search__clear:hover {
    opacity: 1;
    background: rgba(255, 255, 255, 0.1);
}

.luker-gpselect-list {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    padding: 4px 0;
}

.luker-gpselect-divider {
    height: 1px;
    margin: 4px 8px;
    background: var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.16));
    opacity: 0.65;
}

.luker-gpselect-group,
.luker-gpselect-option {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-height: 30px;
    padding: 5px 10px;
    margin: 0;
    box-sizing: border-box;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
}

.luker-gpselect-group {
    padding-inline-start: calc(10px + var(--gp-depth, 0) * 16px);
    font-weight: 600;
    opacity: 0.9;
}

.luker-gpselect-group:hover,
.luker-gpselect-group[data-active="true"] {
    background-color: rgba(255, 255, 255, 0.08);
    opacity: 1;
}

.luker-gpselect-group__chevron {
    flex: none;
    display: inline-flex;
    align-items: center;
    opacity: 0.72;
    transition: transform 140ms ease;
}

.luker-gpselect-group.is-expanded .luker-gpselect-group__chevron {
    transform: rotate(90deg);
}

.luker-gpselect-group__name {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.luker-gpselect-group__count {
    flex: none;
    font-size: 0.85em;
    font-weight: 400;
    opacity: 0.65;
}

.luker-gpselect-option.is-grouped {
    padding-inline-start: calc(14px + var(--gp-depth, 0) * 16px);
}

.luker-gpselect-option:hover:not(:disabled),
.luker-gpselect-option[data-active="true"] {
    background-color: rgba(255, 255, 255, 0.1);
}

.luker-gpselect-option.is-selected {
    background-color: rgba(63, 208, 180, 0.14);
    font-weight: 500;
}

.luker-gpselect-option.is-missing .luker-gpselect-option__label {
    font-style: italic;
    opacity: 0.85;
}

.luker-gpselect-option:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.luker-gpselect-option__label {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.luker-gpselect-option__check {
    flex: none;
    display: inline-flex;
    align-items: center;
    color: var(--SmartThemeQuoteColor, #3fd0b4);
}

.luker-gpselect-empty {
    padding: 12px 10px;
    text-align: center;
    font-size: 12.5px;
    opacity: 0.65;
}


:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-trigger {
    height: 30px;
    min-height: 30px;
    padding: 0 8px;
    border: 1px solid var(--lw-border-strong);
    border-radius: var(--lw-r-sm);
    background-color: var(--lw-surface);
    color: var(--lw-text);
    font-size: 12.5px;
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-trigger.is-follow {
    color: var(--lw-faint);
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-trigger:hover:not(:disabled) {
    border-color: var(--lw-accent);
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-trigger:focus-visible,
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect.is-open .luker-gpselect-trigger {
    border-color: var(--lw-accent);
    outline: none;
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock).is-compact .luker-gpselect-trigger {
    height: 38px;
    min-height: 38px;
    padding: 0 10px;
    font-size: 13px;
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-panel {
    border: 1px solid var(--lw-border-strong);
    border-radius: var(--lw-r, 8px);
    background-color: var(--lw-surface);
    color: var(--lw-text);
    box-shadow: var(--lw-shadow-pop, 0 12px 28px rgba(0, 0, 0, 0.35));
    font-size: 12.5px;
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-search {
    border-bottom-color: var(--lw-border);
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-search__input {
    border-color: var(--lw-border-strong);
    border-radius: var(--lw-r-sm);
    background-color: var(--lw-bg);
    color: var(--lw-text);
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-search__input:focus {
    border-color: var(--lw-accent);
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-divider {
    background-color: var(--lw-border);
    opacity: 1;
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-group {
    color: var(--lw-muted);
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-group:hover,
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-group[data-active="true"],
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-option:hover:not(:disabled),
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-option[data-active="true"] {
    background-color: var(--lw-hover);
    color: var(--lw-text);
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-option.is-selected {
    background-color: var(--lw-accent-soft, rgba(63, 208, 180, 0.14));
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-option__check {
    color: var(--lw-accent);
}

:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-group__count,
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-empty {
    color: var(--lw-faint);
    opacity: 1;
}


@media (hover: none) and (pointer: coarse) {
    .luker-gpselect-group,
    .luker-gpselect-option {
        min-height: 38px;
        padding-top: 8px;
        padding-bottom: 8px;
    }

    .luker-gpselect-search__input {
        height: 36px;
        font-size: 14px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .luker-gpselect-trigger,
    .luker-gpselect-trigger__caret,
    .luker-gpselect-group__chevron,
    .luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-dormant) .luker-gpselect-trigger {
        transition: none;
    }

    .luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-pulse) .luker-gpselect-trigger {
        animation: none;
        outline: 2px solid var(--lw-accent, var(--SmartThemeQuoteColor, #3fd0b4));
        outline-offset: 2px;
    }
}

@font-face{font-family:"StarPort Symbols";font-style:normal;font-weight:900;src:url(data:font/woff2;base64,d09GMgABAAAAACIEAAoAAAAATWQAACG5AwUFAAAAAAAAAAAAAAAAAAAAAAAAAAAABmAAhBzKgYwUATYCJAOCSMuBJgQgBYMcByAbs0xR1AfOy1wUZZq0hkzHYSqyvBOnHJxcTB/I8U8mHo/EI0syZByhsU9y/56m2nt/d//fv4QWegW2zNHGoIQ35CZFJenUKaucFFKnhFti9wh13HKOWAfEPmI5BZYSnrz+3mmfI9+z9UvTsyVdaZIszW73rFaeK+kdpwP0AfwsBX14BKY2VjoLPRpC8n+qli0h6k7kRt7lMiSeQyyq65zK1BQuGuDPxwAYDAKHVIxPS+/paSltuoghcX4YECdTwSlkri5lOoTUNDlVsXLl3q9339hF2bszhMo02ZltP9URoDtsP//v5/5gcxotV4t4hkhwRcLb+HzHmGZW439bu39rox+JZpjpQjjgOAifAIhEEG4HCQCPxfMB4Ch6wXOQgdtXCHAB5uehBXcMWxb2HgcpjL94A36n/3GAsQDHjAFC+9G24NMAEEERCLA7nrrYO0Mk8v+LN0ECEmyC8T/x3vDX0/96Vpd0OV21OyXubupu7x7X3d09sXtK9xwXOuiQK1zjHd33dJ/qfqn7je63u//u/ndlYKW4MrwyubJuZcvKaSuPr3x05Zcrv175/cqLK68eyR2ZOfLAkc8e+e8zwjPFZ3vP8fc913ru0uceeP7W5//0wv0v3tDvA+T9yNiVu1q3oh1z8d7uvu5Z2uLA1U+Lr3S/daWD/+u4//PCS7lLsx/Kvt+SLDB75j/NZfP35o/N75nfML9qfsXsmJ8xP2Z+2DxsPmU+Yd5j3mFea15gnm+eZ+4wt5tZ0zcNUzZeNZ43fjtb40HjLuMc42zjTGPe2GYMHen6x/W79QV9qz6i7lI3KyvKv5TfKR3+XX6J/FX2M0CYf1YIVr+Lh3EJYgCcQaIUvKS+HwcKHsMLg+lMOn6MDY+lUKbuW0whUBHAuWH02pJRUpYi2+JiGiVfBAgA/WWSYhumYAucAeCWWUyNb+dkdAUT4mFexQnFMlR/Q+sB2RkmGvPGBr7HaKWMqbifUhgbY481YZV5JMJ4MrrqdLp7jOk75i++eH7HIWOzV6Ahaj2+WjQMv8Jo6ewGmXFz/pxz5i3O+A5ZVeXsAtOxrete7x2erhNqmoSYJiXu8fFcnnLB4KuofkI3NKIj6kQ39AXOSzerIAL0OyTBDlRgDHbAeQDuXKF8VjlQkNj41kNaKZHkj6qkynQoZMOJmIz02DMS25abyDYAHeqjCEJ2XcQc606XUyUMVAAdJ9eWHtI1fRCeV5akPuQcBzGdn1BH5zrX9TSBu+/3BE0T68eIZn3HUgaQcpeaNTX50DLGi8i3K6ZJmrZct1xOqdefkZ7SZKZkGKgSbs+CEhwH++EQ3ASIBj/OVAhyqTnWX4OaQMLOIIQqSMoKiBCuoRNlkChCoQRMRrKLB7MaG7kwwx4Yr/v2EecJ50aH1vrwJBewWrml1WXXErDy44jmlfY6uKSyOUNIsIIJkAp2DrLWfSnlbT7rovXj84NtWafaJsqWvXFqqUQhbdtrK5G3eNYDsoSmQmHtAZy0tHwEtsJpcNU41sKijrFYGpIIQ7ocBg2mVGYaY0FaN2JClCVJzQ5LkFT1mJmvsPZndQq6jhE8e4DPT2BUHJiRhEjDHCWJrVolJYkPSwJhM+/K6aWblOXjIWx3MRjBe+t8QQ2t7yBl0lCRoihkBgRRZDOxpgzlbz8lS1cyY9hKwIi5GQdAJd0H4FdgNQAGvh+r2LkAYN7xjZ2lOtZJAIUd+0e1+IyOudzoKEP6CmyzD9HeMMDE1PEzirWz92LZBohBWCYvL73uuB+SW3nnzlBuiRyAiHObHchDA2CoYWFcvw0hiYBuMSMz5Qci2li7mXNF1xXgptn5fevXE9KzfbTtD81zzvzsTdetcH5zDbvQarsEuXEA7rg1uP8MjMN6OA5Oh0vhZngrfNR5ieOHowkq03RZDa4/q4OwBhKFemMNG3JQ0fizOJ6Na4zZQgMmrhDdGOzyvXV1YUYmrvniEMhzsLeUtUUfQJgWmXjQytHv7JYx6XUjLPaExXUjF7NSI8iDRUUTwyDp8ZOTwYYsVGAjAPqzuhIXynrror85OZNm0yHreC4UVWSV2TqeKsWjjz6ETnTaHFhu0yJJpTuKrVRZZ+0m3S0R5IcdsdDHggg72ILiupg6hrEtwKuO+negDfhJzvsAYp4avjjwz3APLoAOeArw8MJ/9cBVi7SWFhfmiretIz1EQa5XTyJxN3UlEnvrFonFAn/vwB1TL4zuCEczKUFbL2KnZMIcWIceoUsaMCuMzerZqg7+DmmkOrmlzKfyeduJ/AgSMjL64MbRSWUBaszC+pzWOnCAq+BqVidWmwTTACiWMxslbKgoRAhqJy8StL3xJJlmgG4qj2CpB5Akd3fs8h2iodu8OpwCtzVsn1qIej9c3H1iqWXmy1md+y86MmeS42QN2xJDS7WcbTMUhE/DMjmikq8VkECmb3sblQOCuuH1lj1DR1zq7cRP9XYGRLz4YpEE+KkMY28MgEC/iJ2GtZAAuKWuCOg3incdliw2+94uhJXpwGR73Pf53dlXO25enzhthyTs7K69yA+w5pa4z0P0em9U0ab6EHnbeNErb3wjCM72RZ6GxMEqEnzJS16E01oSiF6DGBUkW9d3V8PtsqazhWwj9+NJZImZra7BKLvmpzlT08xcGMNZfbwXqerNJc6bmq6jrquHVQwHBkIkRPQeOvgKfhZsqMDpADhcIRIN7JZYk6ipoAgio38lSLLmXMBVUwCKjqFhaPYLFbuAqCa+KPFLJwic4tlF23Z6P+ViUVRU42SNP3L2I8f6ZoGwo+Vs4TraKGvEx2y7eHaRx0nOb7m+z1AVD8zsI4xDfWipLZZhBK2h9VzxV5jih8AeHGZyFBtxOWF8dgCBuGZRdTxVbxnfauhGvtfOl3WHjVzWPPzpXgdMMNW6ESV1JKcd7s5CzvQHoAfRtk0nPoRpZcGxi+ktk+YPBpaKExuEaF6nA+/vUpIonkc1lb+CCd4BNdFoWEH8ORvGtpnP+U1vyI57v1AhGcvZE9dGtF2ro9rLPaodpsncw8TjstZWHk6t9Tq0/rDSBrSlPmSFnMCjqKFjBziiJzCO847L3vfYY9XOL0I82vPoo8b+tQAh6S9jwo8Peak8g24nk696TmDjjhIaLGVhapM01+B7HGwaQpc1JPWIoDB0yF0Ywvy6O1Xv+zExv/szH0rT1LYTw7DtVZcq2zASLJUfeHDbto0PeCd6zqpjxh5coCtc/LwAgjAv+nZY6LlCOs9eCyo3vldBWYixYDfHZ3hTb1c+5mM8+J/pJGoY7rqcYyMORiQIiDYho7GOEsX36JwJxJToz3WqrSjo2Lmq6wSEBLrBsiI3UCIe5T757Ft7E1mf/DVwzNVq0yEXCoTQhzK9sGuUJRh/rFPZ0BBiyFcZGQCEmqsbIlPW7CsjIsUrWO1w8kno73s3VH6oDtNutU5ulA8hHgnrBM6zKQ73QLPKazddar3vtQZxuhFTbT8amogG/8TEOYNtsDMtzY1y1+VLiCpQOEJR6Crjv/x2im9+kKa5lcJgWteoNRtKPYhi47y4EiTCP9uH0wd635PB8eTXYJ1if13YEGnw9AvCBkTQXpOSYDEga3XZkG9J6Pf6y2QbtmH4lxtHj0EW+8Ng/xzvx4QPybjX9GcTZ2ZAe0Q6i8VpDn1CGG2sD32woSpJahhWqsPwYCKnnaa1fsdkS17hH4bKFSJopdIEW5fzgcwgJwK2MQzLpRCualq+UnHehhi0XX7LJX6nLhCuqLyAZ+7Gx0eIwlUQ+i/1P03uwm/AIDRgt68uhAioSSFFoC5rtbBJbnvvRCyr0ZwZ0sor2DKSOq+G2JqaRZrhsQcKnqeKYuGvluczd/qpkbVYfNGu6bKUdXbKmzL55DyeUT4qvWK1stszc8+Kz2qWa/bq4evuGYwGM+XQaNm5fQ8PCUy/MnyjWCwXr25p810l43UU5eip/uJ7JsV1IPRf6S8TCdvgwOCvkKXQjY0fH+E2Fq7fsrGbsJ8C1HL/hAWE2i8VRQt7zVBTlF9pAWB/PbGNbm/J81xE1/Nw0QUq2JT2m/IPQBnWwgGBcx7a9X2qoeBkEee6/LuUVKfZsBYycSuokHaHuL7WTY5OOuMar4+MFu/PAt/gWgnnieW6GFnK2MiN4qoI3e7IyI7envJsLFbR/XxlVfGtivWdJAwjbl7HdzEjGSR6SAxZ9iN9TZlFEfn8pdnyhseqr9zCdwbjfoRDf+orMDcMtBzqqme0cJkVABdwNMUiQ1GY0fY/GLENLkgcuEUt6ovSG3xS4o2tZ21GF1GtMWhAQxg0ZM7AGTqNLxK415VE7FxB/YUHXFehmq5pokSdcnmh1h7AJNcFlfbXRdd8TRQlqmn6kAnwMajDqQu+BuvhBA81VpslnUhdmmBExtO1rYTUj/L1hiL9We0frhZcKjjGYvm6Hzc+tFrnXeWKmlzq0+tVnDcXs53sOsn8AOcbGrwU7Rs9N1HtXFaiYFED0ZznVieaxinfwCzL9y2LveG42/j8R/ygFfgjQPsv9bsE8EPgwSgksAAH4XoAN4CeMhxs62fwhggayhRh38igs/rlgMuXFtCEgZk0x1e/Z+o7maKyEbj4CoPGiZOe38m50dNbPgNmUMNoznpf1EXls/FtltOU2YhE+gaCjabeTirn849s7e9qXTm9HyDg9H9EDuLTsBGuB0VWq6iFgVYKL4EP6ZFgIgym5opwxo3aBGXH1o78ytQDzFGUsg81xm1Af/seke1jM9zmRaUSIsuarpJMvhCE4aFMFGV8QmxkhKiqpss4KIrDk7fvLE9fe3FWXIqDjD9pA4sPfHHoY5Pr1i5jLQ6irGuaQgQZbUL8uEtp4FAYBoV8hiwc+V8fXjIxk3E2Ox2IH1/XovhWaQqSaaxMjxlcq0cJv+sTSbSjFDUezF9IhAHqAlxpUURpehPvkV+ioOsVcO6a56JysZJzC1EraSuPl13sXOmGOxzzsO19DgXXefZh07kjt/K1OziqOrjm1o0qaVLE3sPWYSMcDQtDc2WoghqK1WwOHEohjfVl4srB8nAY1sIAaREkI6LywC1XbM8YEVDj6hKjwfpwI8KXY4xbq7VBCqZdGWZVNSgUggfCq4Bvr6eq70h+0WLVeo/YGmqbP39tZGcHXRzM6brvP/Dmq3h7vq/r70j+PlO6FUdvWSkHG23X8zzaIPqYr+QVNQiPqzhzwBZrw39uYK4zthsIgmV4CNtNHUt+SuKIecHpGLbwfos2vMNp0oeojkA8qtj/Kn4OPwnHv0AcZjoFhdSWSLyRq4NhIPa+juJiN5NxPxVFpfG5u8dVlcvyW6YffTQPw1dD63UM4aOwUAh9fyn/pCVF0bTDrntmDJ1PPdRvRm+R5W9nvqU+nPlVpXLmR77Pl+b2kurKDu9mGAQM8lAOZmFrao18IXCRB+UOP47U0sRSHhGSb8A9zs0+Q5Ctb1ddx3GrT1tg26BXeSZrVlvEwbWSNg5G0SDOpwEETfJDEMAkbAdwxUIGnVWqPUYT+jZdMhj6T0vNFzm9JXZynwPY4vjzQEERk7/QEmhQhjVwPJwK+wFcXDTRsCgHjgs9p5zOUWVVKBqQxyuPdDZae2mci59W0pKy8FIxpTTBdrZ2QmmyKz/c7l2CAFa/g4vYgUGowxZhqHGVqBVKw+GYFxP1lpOQD/AaodOUQJmlEpXLntGyI1kuIllNzx8TbyosynJkt5tyGyEv5ptomoOUMTIz52rJFApVHV/LCCWutna+r2Bt1dlXYVmxwOZXGNygHOQNA/ErYUN1LoXDNTyIYGtJEXP5aY/HSDzRsLWOj1YLTs4TAkkBdJfUr92z2XEyOfnEZN+bsGj47U4nCnnE6tD4/9IJTcZsuwlrWE3dYTUY4kbQc7nvT0TxROOyQj+oWsbibo7NK+X1GHvxITEiaxYUtTu1n+qdNfNaUly86bOwE06NSrUgNBX2Dhs4yBjNlrW5OAXxpycNxwdw2lEQlko2MFRN4XahMDrar7a5qqoe3vp1pnfDyDtkxjNI1D5jOdvciaVyVfMsC9GyPO1HuapvymoiFcdap3wNXAt3wBJ3D575MIByeUSdYUquXVIjxHryFHbcYBuyoeM1hKaCp1wGOE+uMsMWOz5Ldg4aIkwhh/nGAGWY1DjgzW5WTmoUPdtU/DhDx7zDHes5pNTv2rqB6JV3tR2PPHI6TsLXkKRc03TfHRhT1dJg6PmaOuo5uu65mQQhO2DI+XwyWPL9YGD7xCzbyDqOKHPZ6f3D53q2nDct/jbX3IrGDr9NnzUMY6uxRSOYcJIgpds0AY8StHlGMUFB20Q5IztF6Rhr1xsJl3YSSo5/01G8nrKDSNJlXSvDyXA2XMQBYWnEvk4wf4SJqGRW1wHsh4p3S1ny/VbnblmbRHx6m1NzLKr3m8jAmqauB4WKrjMV6DqJaSxAv2oVR1P+P/DNod43txQg5tk4kHE9vs8WYiuMe27G6glZjHW9GLnKN1boFg/07u4JgECtv0wifCtUYAoAWaMbogFByZZCeEPV+ZBbmQ44W2VjiZV/cZTjNN3cAc4e3nDbb9m9bjbj0SMva97w4Xa8axtivWD7Ybcl7HsN70Dvrc0bP9xGBwQT+B3lBR1zzCMUaQmARpuh1tHZtTxHLCxwoXfRftvej50ezFY+1w9BUWd/BuF/hgxpOYAGGRhWGoBXyQmFYcnyDuby+YxPSns++svIgkczpTOTpsqa4sMgUcMffAGqsBoSOB48DaoYIo1TyDT7CF6YfkfQ+Ww6JQEpH/TyVe1Omi61AfGD/+J8DGPHwoqbA49j6S/Rh1EL/qYnrwxOaQKAkGwAVJ5nM6T+gUlHtuVL31fJtu1SrGInh2u21IlM1oQJuNh8JeZISfRn0Gy9wGtS1CgaZHHks3kgp1c4hIT4mgs4ikTimVElwfe/Eh6UdF1KqGVzfjTntkUTx3XdYRcjh0xYDiEOIXoWiWPKquUyajmizaklcq5pmmGYrlrZ6RDizFSOpVAv+Lehvo+oLpU72fMsyu2ltXPsJ/9y4gUOkaqF3VTVMmVVlDQZD2ZXIlLNMDTNQC+z/hsgOgSAAfQ/SxL8KqiwEeZhD5wK58EhAAxroWGRWYwHRgHkcyKMY3yCGRoUBwd6IyxzEmvIEaZTsyrs0Duz02osLynJ8S0LOLWEleP5jHbvPl4Q3k5Iq1xhqWXCQ5cFYStCUm5VZBCdl1mBPer/l9F2v2e+IAjh+cfpBXskfKhQHkUFxInFrlg1h6+uWGOKElN/wZhZvXq4gotDRZaXw6sGueDk6JSRYvngYBHxu+c2RK3qH4jp8LGy6L/POFUigJdojODXengdAybEy6Ea4bDBVnbSUG9y4p/P4hGLJIJuGNdstzwXxUdkrmjf2WejhR3Hws+oXq91LDMaP2cy7p9IxU+qKpc/PsFdV0HgKp8rrYVjmevHmJDuXmiYpzKcIZqMWjDctHT8Cgs34B16Zwr28PkyH/eBYSAJDtoSVQfnXtszN1Zkbnxt02DC6F1QN+/dufaO9wLL5Ttrn5ldr8LnAWE7h8CPawsJ8Mqy9/tUsg8GBA1DG9wUqhBYmoLxxJv8jpV8jT2vMlsF+xW20zBse8sZhgAF6P+QAB6GMdgITbgeHoRPATS6MEalqQ+05GtC3f3QE6XNtBWpHf9f8JIW37EXVmvjPSCqGksPNZK5/0ZNHbizxhgKoyl/QcD5L6S1hpICPKWTyBQVp9XJmpy/K+YL6dMX+n9R+UXkKoGOEzTSMp5yqDTZpJlSL5EpqTCKmJxRgtWdrHGhku4Ce+i7GEol3PYCInL8DrR3McZaCu+fq8W4d43HMdNLMe2lPtEN93nX0ImPTxmGUaurGzaifbD3pHtAsy7uhZyLHoVsxS+BDdP+EM5Icc2rQlYLaw7mzW4rKkx6qou945feQ8J1MWzL/O+QuNy9AjY1UFyFsqxLjv2ggT2A3az6smnbmoaofriwan/2ALawtn6KUl1V8fBAu7Mrkgg+r3gsXAiXww16FJ5i1G5EEB4GnCPotanNOfTRhQBSYISj1NxonbwR3LFoH6EiHxoq6gaUJ4NOUJG1/B+d73OKLBNatlL1fWET8g0aYq3UelzW8XZd5p5bqgnUNnDcJPh+VbGtMMOQ8jUHmpZTiCQRJavbqjY+W+YHqr3Psqyo/shZfRhuWgkeRkkmmMtWmKJogUFpNkBNIGdlhuJClzmX9YmheOksImgYZCk1Ak1RWCWbQyJL+EPMSFIGNdU2KDVsVWtFUZR2oqjT6aRRRD/n01IMezO69lr0yOjnCBLzNmLRs4HGeMl1Aenq1W8ru1gsl3v9GYk+ixZZnZ8/7fnpTcVlvXfDoczxxcQQEiTzyPRETCrXCo5tO2OiMhW9d5WCzfH4n++xJClD32S4m31GFwYw1xwTy0iOFmFyhuyPG5NST2m58Y4DUJzBS7ygf8zWwDycCGcDuH6xbitP0ggyZYR4oyMQ9TvzmV7ySgJRW2pmxxCiRKa6EYQUAJX4L87Htth2whV9qIpiMkrLZJg1kl4DqXcnBhF17ja75w/jbAqkVOwIyxKyE5kSks7ZcsJ9b4CkfHOgxy7glx2YypB+KwyjxavAp3hnE26qHDwT77JEmMsm/vssQOy/1v8C9rEDRYjhBDgdYIhlA+khL5s4OdZZsob8H5NEqnFaBSbX/tZY0iRJYZTPv7o2YPg2TdPKm/xB8A2LVURFMa4JrG8EL3POKTshFMQQzeg7pmkGDA37oek4I7pkWD9nXlUV5V/uV6665vP/huVfqyuKUKXWN8JHwjCUSHg8ozwyCN5oGEZYpIvhZTNezXUfWWKWc011QtVo5GJ/udSGk0HfxRsDJ4mSblPQRvLQPTXqOoyzmmmsBCFchYaohL8sgbLWwsgJJ0ykt9KSRSH5aqiUWmueU9gu2nxKg2u0y8qzsAHeAY9mdO/DQk7USUM/EBA9PGzt0Pn9OEDTy8THImjJQLUMfvu1S0ert1ytccwLuH2g4w61VFfsjAG2YjTblvv8N5x6nR6VjaFOqUQV1dAs05B7t+oy58kPEgkqlm1bCqKqKobCVS5Lwsu4lAmSzFWur3WqyPBEVb2kq2r9tDCTCf9ui52RpNfeD4WiKZuG5TmOqSNhaGhc1sXDgz9JFQVBVB2NUSpLsmaalkplpmlDqFpNQZN3lSjVbU0QRUGzT2RUlpg/0lKYTDXNAcvZOpPu9868petWPm8ahpkHkIUnoBg/rCnYBlfC+1DFAWJAKSWY1GydoQNtp5aCKYxLekcT0pCHzRgSbsm+qbf0uoWFKCARuZvQwCBxVZFJ0lxAlHNi+0nwaA4thS6hAmYPKInNISj6QYcfN50+FvGggYOiTU4KnNPYaj4ed1VClSlSVK0/nxwIgoHJp024mPqD9YC4Px8lxB8Ym7peREyGLguSKFnhUQ96iyXuX5OSIBmcEAgRdNNUGSVoWU2pJghvGOOIiz5RRGFnliu2JpO2wpmMldliYfI0d4JIJCqrxOR8RFWBlmj8nFpQuCQRURQUwTCGUJAsOalPCLTFsiGoMs1GR2bjb0XXMQmfnp4IayMTFJ/cfS4ZuquqChaLUz4GVJKEgeIpQfxd2MBdHB6+dYnIsoCEMEJ0maOoKJZhyAQRkXxOUdVsiIQgCpamnfwaTbMEREa9fK0nCgV8P1NlWZQppyhzbokaIYRoosW5jJRTWZRllRFu25ww7WVsQraFbY0LtjwtMrZHo3UF86HmpIVP0wBcQF9YgRnY9r52w8VwBdwA9/l2R32vE74zCGJO3NVSJx0V39GJRlNr1m5u7kQ1PK5hsyas+I1J96vRcN9qkfDGHW72usBG3LZutyJBMTizz49RRBaI3vK5dhPHe9aP/go/KREiUaqQzYJCpTFVGOTV6u6goB7PbUb/MDi4bOwZvA6vqsLaknVOKbYqpp7jJp5PahAkK3+yt0uIEtWDSsXoVMkPj9v3h+PDV/cMsz+INZwPx6PxMD98bAkpBOVFLcD6UCRCdmS2a3wRlLTvnrWs+VBrtzL2/fNAXzqJgMnaves+O9zkvJ0+ev/ybV1KOUcPaO2oN16DBI4KUrZCjSXJzUXnDWpGDIxpsRbKPcyRMGT2iJSffATpq6YHqTCLHqscTIncb8xSzYAtpnA20uvWYchkWeLsH1qjnrlZZmstSZrgumDJZsgvideJW+6DQ82Ix1oPpJH6pjy1FE/tP50XsB/T+VBvucYpi3UdWV6uA8d0XDtNAWjYG4R9HH8cXAC3wNvDsFBJlz3UsuncjBwQ+e/D/kGfaapdV6r2nBIlNyxdswWuqSrtp5ldR155Zq4bBrHvHc5AHebDk3I1eleZrMdx5rMwUMlnP6RV5ew4BbfFjo7ld+4jwmeevHudaS4lpJ85jRGEpSScUQ6+S009a5EuofQyC3UKv+KtQy0LibLU4FY+DgRPJI02rhewa4OSYWllhROVaYlayOgssajkd9f4oCTLUk4xDCX3Fg7y+Sb1mgO+UstxhxWRWGgYaf8O9Y5YROQyolKhtKiqRUorCqKMLqFcJFBegi1wFtwC3dkMpaT3kloSEoJvx79hgvoORXFvJGIoxKJrrJAfEH2mfE5zrJBVbst0VlClueYuKsu0Suku7QM0EWOqR8jxd+kn2/eh4A6WliJ7uW+Zm0g2PzBUP3sBKfg4VRoFzcCj7mgeDsJN8CC8Cw4DYIkYAasZbYhii9b0DtbTIavYG1eqsF81uxP8puh0en0vuUAQ6ttg0qvW/pbpOlujwiILnO5pdja17m9XS71u620DUUrb3ufKQdnx/nVgM4nDAooH+rpykaqeGIRWvrymLalte7IP0VszgjKRwBzb7987FpYAPQECCJIE+3/ql8483vCcrBIgS3+Kf76T3nL/mf7HyX34HQCQ4dQEAvwDUYWk19wzMJHn97YHUwDsgEVSAJKs4JACpIgdlno8K9CAnsNokFC6apOwIxEE8in0e4X+S/v7r7CIRHga61MpOFEz3/NE7IwpmIotnwPxvVrUkTUPbRJZ9pEkIKJQntX+a2IgmxRQgi3KUkth/t90E3wJ5/HfJCXfFgqiIO4VU/HLkiWdJN0m/ZzONR+mP2EFdhS7iT3CfiLn5TfIr/CZ3Uv4B/jLyl0qVXerv9QEbVK7Ufurfpcxc3S3aZkt8xtW2breNu2L7e85e1xw3+H+zqt453s/9m8PBoK9wdfCx8NnB7YM/D2zkHlvdvXlx3OjuXfk7y5KxW8MhoNXDP4ouqsEpRt9DHuAALAHHwIfGlsBwuFkBqeAAChymZwBOFyKEMHMpQRkOPFSAepw2qUijMH9l0pwLnziM6UwglnYBpfCIlwLl8EBuAD2wxUQwQicA6NPZ37dPZg4cgtcDefB5dG5xDl7585ZZqfp2GXEKM61q87ZzrnY4G6lN+3ciRPpoSvhIjgvvrgRxNdSruyk642Ze0C43iNoQAOmYQrqEMNamIVpiGE1zMoRT4Lnj+AqDs66dMEcTMGscS51VJBm3YHJnQswBwA=) format("woff2")}
`;export{e as body,a as css};
