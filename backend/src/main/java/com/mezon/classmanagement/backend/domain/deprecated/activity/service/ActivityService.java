package com.mezon.classmanagement.backend.domain.deprecated.activity.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.annotation.RequireClassSecurity;
import com.mezon.classmanagement.backend.domain.deprecated.activity.dto.request.CreateAndUpdateActivityRequestDto;
import com.mezon.classmanagement.backend.domain.deprecated.activity.dto.response.ActivityIdResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.activity.dto.response.ActivityResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.activity.dto.response.ActivitySummaryResponseDto;
import com.mezon.classmanagement.backend.domain.deprecated.activity.entity.Activity;
import com.mezon.classmanagement.backend.domain.deprecated.activity.mapper.ActivityMapper;
import com.mezon.classmanagement.backend.domain.deprecated.activity.projection.ActivityDetailProjection;
import com.mezon.classmanagement.backend.domain.deprecated.activity.projection.ActivitySummaryBaseProjection;
import com.mezon.classmanagement.backend.domain.deprecated.activity.repository.ActivityRepository;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class ActivityService {

	/**
	 * Repository
	 */

	ActivityRepository activityRepository;

	/**
	 * Mapper
	 */

	ActivityMapper activityMapper;

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
	public ActivityResponseDto create(
			Long classId,
			CreateAndUpdateActivityRequestDto request
	) {
		Class clazz = Class.create(classId);

		Activity newActivity = activityMapper.toActivity(request);
		newActivity.setClazz(clazz);

		Activity responseActivity = save(newActivity);

		return activityMapper.toActivityResponseDto(responseActivity);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
	public ActivityResponseDto update(
			Long classId,
			Long activityId,
			CreateAndUpdateActivityRequestDto request
	) {
		Activity currentActivity = findByClassIdAndActivityIdOrThrow(classId, activityId);

		activityMapper.updateActivityFromRequestDto(request, currentActivity);

		Activity responseActivity = save(currentActivity);

		return activityMapper.toActivityResponseDto(responseActivity);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@ClassSecurity.adminOnly(#classId)")
	public ActivityIdResponseDto delete(
			Long classId,
			Long activityId
	) {
		Activity currentActivity = findByClassIdAndActivityIdOrThrow(classId, activityId);

		delete(currentActivity);

		return new ActivityIdResponseDto(
				currentActivity.getId()
		);
	}

	@RequireClassSecurity
	@Transactional(readOnly = true)
	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	public List<ActivityDetailProjection> getByClass(Long classId) {
		return getByClassId(classId);
	}

	@Transactional(readOnly = true)
	@PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
	public List<ActivitySummaryResponseDto> getSummaries(Long classId) {
		List<ActivitySummaryBaseProjection> rawList = activityRepository.getSummaries(classId);
		List<ActivitySummaryResponseDto> responseList = new ArrayList<>(rawList.size());
		short rank = 1;
		for (ActivitySummaryBaseProjection item : rawList) {
			responseList.add(ActivitySummaryResponseDto.builder()
					.rank(rank++)
					.userId(item.getUserId())
					.userDisplayName(item.getUserDisplayName())
					.userAvatarUrl(item.getUserAvatarUrl())
					.totalPoint(item.getTotalPoint())
					.build());
		}
		return responseList;
	}

	/**
	 * Action
	 */

	@Transactional
	public Activity save(Activity activity) {
		return activityRepository.save(activity);
	}

	@Transactional
	public void delete(Activity activity) {
		activityRepository.delete(activity);
	}

	/**
	 * Find
	 */

	@Transactional(readOnly = true)
	public List<ActivityDetailProjection> getByClassId(Long classId) {
		return activityRepository.getByClazz_Id(classId);
	}

	@Transactional(readOnly = true)
	public Activity findByClassIdAndActivityIdOrThrow(Long classId, Long activityId) {
		return activityRepository
				.findByClazz_IdAndId(classId, activityId)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, "Activity not found")
				);
	}

}