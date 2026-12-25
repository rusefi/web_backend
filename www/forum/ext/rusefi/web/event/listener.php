<?php
/**
*
* rusEFI web extension for the phpBB Forum Software package.
*
*/

namespace rusefi\web\event;

/**
* @ignore
*/
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

/**
* Event listener
*/
class listener implements EventSubscriberInterface
{
	/** @var \phpbb\config\config */
	protected $config;

	/** @var \phpbb\request\request */
	protected $request;

	/** @var \phpbb\template\template */
	protected $template;

	/** @var \phpbb\user */
	protected $user;

	/** @var \rusefi\web\service\utils */
	protected $utils;

	public function __construct(
		\phpbb\config\config $config,
		\phpbb\request\request $request,
		\phpbb\template\template $template,
		\phpbb\user $user,
		\rusefi\web\service\utils $utils
		)
	{
		$this->config = $config;
		$this->request = $request;
		$this->template = $template;
		$this->user = $user;
		$this->utils = $utils;
	}

	/**
	* Assign functions defined in this class to event listeners in the core
	*
	* @return array
	* @static
	* @access public
	*/
	static public function getSubscribedEvents()
	{
		return array(
			'core.viewtopic_cache_user_data'			=> 'viewtopic_cache_user_data',
//			'core.viewtopic_cache_guest_data'			=> 'viewtopic_cache_guest_data',
			'core.viewtopic_modify_post_row'			=> 'viewtopic_modify_post_row',
			'core.memberlist_view_profile'              => 'profile_engines_list',
//			'core.search_get_posts_data'				=> 'search_get_posts_data',
//			'core.search_modify_tpl_ary'				=> 'search_modify_tpl_ary',
			'core.user_setup'                           => 'user_setup',
			'core.mcp_queue_approve_details_template'    => 'mcp_queue_approve_details_template',
		);
	}

	public function mcp_queue_approve_details_template($event)
	{
		global $phpbb_root_path, $phpEx;

		$post_data = $event['post_data'];
		if (empty($post_data['S_CAN_DELETE_POST']) || !empty($post_data['U_MCP_ACTION']))
		{
			return;
		}

		// The queue renders the post details form without its quick-mod action in phpBB 3.3.20.
		$post_id = (int) $event['post_id'];
		$forum_id = (int) $event['post_info']['forum_id'];
		$post_data['U_MCP_ACTION'] = append_sid(
			"{$phpbb_root_path}mcp.$phpEx",
			"i=main&amp;quickmod=1&amp;mode=post_details&amp;f=$forum_id&amp;p=$post_id"
		);
		$event['post_data'] = $post_data;
	}

	/**
	* Set up the the lang vars
	*
	* @param object $event The event object
	* @return null
	* @access public
	*/
	public function user_setup($event)
	{
		$lang_set_ext = $event['lang_set_ext'];
		$lang_set_ext[] = array(
			'ext_name' => 'rusefi/web',
			'lang_set' => 'common',
			);
		$event['lang_set_ext'] = $lang_set_ext;
	}

	/**
	* Update viewtopic user data
	*
	* @param object $event The event object
	* @return null
	* @access public
	*/
	public function viewtopic_cache_user_data($event)
	{
	    $array = $event['user_cache_data'];
		$event['user_cache_data'] = $array;
	}

	/**
	* Update viewtopic guest data
	*
	* @param object $event The event object
	* @return null
	* @access public
	*/
	public function viewtopic_cache_guest_data($event)
	{
		$array = $event['user_cache_data'];
		$event['user_cache_data'] = $array;
	}
	/**
	* Modify the viewtopic post row
	*
	* @param object $event The event object
	* @return null
	* @access public
	*/
	public function viewtopic_modify_post_row($event)
	{
	    $user_id = $event['poster_id'];

	    $count_engines = $this->utils->count_engines($user_id);

		$event['post_row'] = array_merge($event['post_row'],array(
			'U_COUNT' => $count_engines,
			'U_USER' => $user_id
		));
	}

	public function profile_engines_list($event)
	{
	    $id = $event['member']['user_id'];

        $engines = $this->utils->get_engines($id);
		foreach ($engines as $engine)
		{
			$this->template->assign_block_vars('engines', array(
				'E_NAME'              => $engine['name'],
				'E_USER_ID'              => $engine['user_id'],
				'E_MAKE'            => $engine['make'],
				'E_CODE'            => $engine['code'],
			));
		}


		$this->template->assign_vars(array(
			'U_USER' => $id,
			'E_COUNT' => sizeof($engines),

		));
	}

}
